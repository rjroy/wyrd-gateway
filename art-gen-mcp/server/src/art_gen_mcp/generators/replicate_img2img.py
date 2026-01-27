"""Replicate-based image-to-image generation.

This module provides the ReplicateImg2ImgGenerator class for editing images
using Replicate's cloud API. It supports various img2img models for style
transfer, image modification, and enhancement.

The generator handles:
- Async API calls to Replicate
- Multiple output formats (FileOutput objects, iterables, URLs)
- Automatic file naming with collision avoidance
- Path resolution relative to the invoke directory
- Model-specific image parameter naming

Unlike text-to-image generation, img2img requires an input image that the
model will modify based on the prompt and strength parameter.
"""

from __future__ import annotations

import logging
import os
from typing import TYPE_CHECKING, Any

if TYPE_CHECKING:
    from replicate import Client

from art_gen_mcp.data import IMG2IMG_MODELS, IMG2IMG_PARAMETERS
from art_gen_mcp.exceptions import FileError, GenerationError, ValidationError
from art_gen_mcp.generators.base import GenerationResult
from art_gen_mcp.utils.file_utils import get_next_available_path, resolve_output_path
from art_gen_mcp.utils.image_utils import (
    detect_image_format,
    image_to_data_uri,
    replace_extension,
)
from art_gen_mcp.utils.logging_utils import RequestContext

logger = logging.getLogger("art-gen-mcp.generators.replicate_img2img")


class ReplicateImg2ImgGenerator:
    """Image-to-image generator using Replicate's cloud API.

    This class wraps the Replicate API to provide image editing capabilities.
    It takes an input image and modifies it based on a text prompt and strength
    parameter.

    Different models use different parameter names for the input image:
    - stability-ai/stable-diffusion-img2img: 'image'
    - tencent/photomaker: 'input_image'
    - black-forest-labs/flux-redux-dev: 'redux_image'

    The generator automatically detects the correct parameter name from the
    model catalog.

    Attributes:
        _client: The Replicate client instance for API calls.
        _invoke_dir: Base directory for resolving relative paths.

    Example:
        client = replicate.Client(api_token="...")
        generator = ReplicateImg2ImgGenerator(client, "/home/user/project")
        result = await generator.generate(
            image="input.png",
            prompt="Make it look like a watercolor painting",
            model="stability-ai/stable-diffusion-img2img",
            output_file_name="output.png",
            strength=0.75
        )
    """

    def __init__(
        self,
        client: Client,
        invoke_dir: str,
    ):
        """Initialize the generator.

        Args:
            client: Replicate client instance. Must be configured with a valid
                API token. The client's async_run method will be used for generation.
            invoke_dir: Base directory for resolving relative paths for both
                input images and output files.
        """
        self._client = client
        self._invoke_dir = invoke_dir

    async def generate(
        self,
        image: str,
        prompt: str,
        model: str,
        output_file_name: str,
        strength: float = 0.75,
        parameters: dict[str, Any] | None = None,
        output_directory: str | None = None,
    ) -> GenerationResult:
        """Generate an edited image using Replicate.

        Args:
            image: Path to input image file (PNG, JPG, JPEG, or WebP)
            prompt: Text description of desired changes to the image
            model: The Replicate model to use. Call list_img2img_models_replicate
                for available options.
            output_file_name: File name to save the generated image
            strength: How much to transform the image (0.0-1.0).
                0.0 = no change, 1.0 = complete regeneration.
                Default 0.75 is a good balance for most edits.
            parameters: Additional model-specific parameters
            output_directory: Directory to save the output file (overrides invoke_dir)

        Returns:
            GenerationResult with saved file paths and metadata

        Raises:
            ValidationError: If required parameters are missing or invalid.
            FileError: If input image cannot be read.
            GenerationError: If the Replicate API call fails.
        """
        if parameters is None:
            parameters = {}

        # Validate inputs before starting
        self._validate_inputs(image, model, output_file_name, strength)

        # Truncate prompt for logging
        log_prompt = prompt[:100] + "..." if len(prompt) > 100 else prompt

        # Determine base directory for output
        if output_directory:
            if os.path.isabs(output_directory):
                output_base_dir = output_directory
            else:
                output_base_dir = os.path.join(self._invoke_dir, output_directory)
        else:
            output_base_dir = self._invoke_dir

        with RequestContext(
            operation="replicate_img2img_generation",
            logger=logger,
            model=model,
        ) as ctx:
            ctx.log_start(
                prompt=log_prompt,
                input_image=image,
                output=output_file_name,
                strength=strength,
            )

            abs_output_path = resolve_output_path(output_file_name, output_base_dir)
            abs_image_path = resolve_output_path(image, self._invoke_dir)
            ctx.log_debug("Resolved paths", output=abs_output_path, input=abs_image_path)

            # Convert input image to data URI
            try:
                image_data_uri = self._convert_image(abs_image_path, ctx)
            except (FileError, ValidationError):
                raise
            except Exception as e:
                ctx.log_error(e)
                raise FileError(
                    "Failed to process input image",
                    path=abs_image_path,
                    operation="convert",
                    cause=e,
                )

            # Build model input with correct parameter names
            model_input = self._build_model_input(
                model, image_data_uri, prompt, strength, parameters
            )
            ctx.log_debug("Prepared model input", param_keys=list(model_input.keys()))

            # Call Replicate API
            try:
                ctx.log_progress("Calling Replicate API")
                output = await self._client.async_run(model, input=model_input)
                ctx.log_debug("API call completed", output_type=type(output).__name__)
            except Exception as e:
                ctx.log_error(e)
                raise GenerationError(
                    "Replicate API call failed",
                    operation="replicate_api_call",
                    model=model,
                    prompt=prompt,
                    cause=e,
                )

            # Process output and save files
            try:
                saved_files = self._process_output(output, abs_output_path, ctx)
            except Exception as e:
                ctx.log_error(e)
                raise GenerationError(
                    "Failed to process and save output",
                    operation="save_output",
                    model=model,
                    cause=e,
                )

            if not saved_files:
                ctx.log_warning("No files were saved from output")

            result = GenerationResult(
                success=True,
                model=model,
                prompt=prompt,
                saved_files=saved_files,
                parameters=parameters,
                input_image=abs_image_path,
                strength=strength,
            )

            ctx.log_success(
                saved_files=len(saved_files),
                first_file=saved_files[0] if saved_files else None,
                strength=strength,
            )
            return result

    def _validate_inputs(
        self,
        image: str,
        model: str,
        output_file_name: str,
        strength: float,
    ) -> None:
        """Validate required inputs.

        Args:
            image: Input image path (must be non-empty)
            model: Model ID (must be non-empty)
            output_file_name: Output file name (must be non-empty)
            strength: Transformation strength (must be 0.0-1.0)

        Raises:
            ValidationError: If any validation fails
        """
        if not model:
            raise ValidationError(
                "model is required - call list_img2img_models_replicate to see available models",
                parameter="model",
            )
        if not output_file_name:
            raise ValidationError(
                "output_file_name is required",
                parameter="output_file_name",
            )
        if not image:
            raise ValidationError(
                "image is required",
                parameter="image",
            )
        if not 0.0 <= strength <= 1.0:
            raise ValidationError(
                f"strength must be between 0.0 and 1.0, got {strength}",
                parameter="strength",
                value=strength,
            )

    def _convert_image(self, abs_image_path: str, ctx: RequestContext) -> str:
        """Convert input image to base64 data URI for API submission.

        Args:
            abs_image_path: Absolute path to the input image file
            ctx: Request context for logging

        Returns:
            Data URI string (e.g., 'data:image/png;base64,...')

        Raises:
            FileError: If the image file doesn't exist or cannot be read.
            ValidationError: If the image format is not supported.
        """
        ctx.log_progress("Converting input image to data URI")
        image_data_uri = image_to_data_uri(abs_image_path)
        ctx.log_debug("Image conversion successful", data_uri_length=len(image_data_uri))
        return image_data_uri

    def _build_model_input(
        self,
        model: str,
        image_data_uri: str,
        prompt: str,
        strength: float,
        parameters: dict[str, Any],
    ) -> dict[str, Any]:
        """Build the model input dictionary with correct parameter names.

        Different img2img models expect the input image under different
        parameter names. Some models expect a single image, others expect
        an array of images. This method looks up the correct format from
        the model catalog.

        Args:
            model: The Replicate model ID
            image_data_uri: Base64-encoded image data URI
            prompt: The modification prompt
            strength: How much to transform the image
            parameters: Additional model-specific parameters

        Returns:
            Dictionary ready to pass to Replicate's API
        """
        # Get image parameter info from catalog
        model_info = next((m for m in IMG2IMG_MODELS if m["model"] == model), None)
        model_params = IMG2IMG_PARAMETERS.get(model, {}).get("parameters", {})

        if model_info:
            image_param_name = model_info.get("image_param_name", "image")
        else:
            # Fall back to examining the parameter schema
            image_param_name = "image"  # default

            for param_name, param_def in model_params.items():
                if "image" in param_name.lower():
                    if param_def.get("required"):
                        image_param_name = param_name
                        break

        logger.info(f"Using image parameter name: {image_param_name}")

        # Check if the parameter expects an array
        param_def = model_params.get(image_param_name, {})
        expects_array = param_def.get("type") == "array"

        # Format the image value appropriately
        if expects_array:
            image_value = [image_data_uri]
            logger.info(f"Wrapping image in array for {image_param_name}")
        else:
            image_value = image_data_uri

        # Determine strength parameter name based on model
        # Different models use different names for the strength parameter
        strength_param_name = self._get_strength_param_name(model)

        model_input = {
            image_param_name: image_value,
            "prompt": prompt,
            **parameters,
        }

        # Add strength parameter if not already specified in parameters
        if strength_param_name and strength_param_name not in parameters:
            model_input[strength_param_name] = strength

        return model_input

    def _get_strength_param_name(self, model: str) -> str | None:
        """Get the strength parameter name for a model.

        Different models use different parameter names for controlling
        how much the image is transformed. Many modern models (flux-2-pro,
        nano-banana-pro, p-image-edit) don't have a direct strength parameter
        and instead rely on the prompt to describe the transformation.

        Args:
            model: The Replicate model ID

        Returns:
            The parameter name for strength, or None if not applicable
        """
        model_lower = model.lower()

        if "stable-diffusion-img2img" in model_lower:
            return "prompt_strength"
        elif "photomaker" in model_lower:
            return "style_strength_ratio"
        # Modern models like flux-2-pro, nano-banana-pro, p-image-edit
        # don't have a direct strength parameter
        return None

    def _process_output(
        self,
        output: Any,
        abs_output_path: str,
        ctx: RequestContext,
    ) -> list[str]:
        """Process Replicate output and save files.

        Replicate models can return output in several formats:
        1. FileOutput object with a read() method - single file output
        2. Iterable of FileOutput objects - multiple files
        3. Iterable of bytes - raw binary data
        4. String URL - needs to be downloaded separately

        Args:
            output: The output from Replicate API
            abs_output_path: Absolute path template for output file
            ctx: Request context for logging

        Returns:
            List of absolute paths to saved files
        """
        saved_files: list[str] = []

        # Case 1: Single FileOutput object with read() method
        if hasattr(output, "read"):
            ctx.log_debug("Processing FileOutput object with read() method")
            data = output.read()

            # Detect actual format and correct extension if needed
            actual_ext = detect_image_format(data)
            corrected_path = abs_output_path
            if actual_ext:
                requested_ext = os.path.splitext(abs_output_path)[1].lower()
                if requested_ext != actual_ext:
                    corrected_path = replace_extension(abs_output_path, actual_ext)
                    ctx.log_debug(
                        "Format mismatch - correcting extension",
                        requested=requested_ext,
                        actual=actual_ext,
                        corrected_path=corrected_path,
                    )

            final_path, used_idx = get_next_available_path(corrected_path)

            with open(final_path, "wb") as f:
                f.write(data)

            ctx.log_progress(f"Saved {len(data)} bytes", path=final_path, index=used_idx)
            saved_files.append(final_path)

        # Case 2: Iterable of outputs (multiple files)
        elif hasattr(output, "__iter__") and not isinstance(output, str):
            ctx.log_debug("Processing iterable output (multiple files)")

            # Collect all items first
            items_data: list[bytes] = []
            for item in output:
                if hasattr(item, "read"):
                    items_data.append(item.read())
                elif isinstance(item, bytes):
                    items_data.append(item)
                else:
                    ctx.log_warning(
                        "Unknown item type in output", item_type=type(item).__name__
                    )

            if not items_data:
                return saved_files

            # Detect format from first item and correct extension if needed
            corrected_path = abs_output_path
            actual_ext = detect_image_format(items_data[0])
            if actual_ext:
                requested_ext = os.path.splitext(abs_output_path)[1].lower()
                if requested_ext != actual_ext:
                    corrected_path = replace_extension(abs_output_path, actual_ext)
                    ctx.log_debug(
                        "Format mismatch - correcting extension",
                        requested=requested_ext,
                        actual=actual_ext,
                    )

            # Find starting offset once for the corrected path
            start_offset = self._find_start_offset(corrected_path)

            for idx, data in enumerate(items_data):
                file_path = self._make_indexed_path(corrected_path, start_offset + idx)

                with open(file_path, "wb") as f:
                    f.write(data)
                ctx.log_debug(f"Saved file {idx + 1}", path=file_path, bytes=len(data))
                saved_files.append(file_path)
        else:
            # Unexpected format - log for debugging
            ctx.log_warning(
                "Unexpected output type",
                output_type=type(output).__name__,
                output_value=str(output)[:200],
            )

        return saved_files

    def _find_start_offset(self, base_path: str) -> int:
        """Find the starting offset for indexed file names.

        Args:
            base_path: Base file path (e.g., '/path/to/output.png')

        Returns:
            The first available index where no file exists
        """
        name_parts = base_path.rsplit(".", 1)
        start_offset = 0
        while True:
            if len(name_parts) == 2:
                check_path = f"{name_parts[0]}_{start_offset}.{name_parts[1]}"
            else:
                check_path = f"{base_path}_{start_offset}"
            if not os.path.exists(check_path):
                break
            start_offset += 1
        return start_offset

    def _make_indexed_path(self, base_path: str, idx: int) -> str:
        """Create an indexed file path from a base path.

        Args:
            base_path: Base file path (e.g., '/path/to/output.png')
            idx: Index number to insert before the extension

        Returns:
            Indexed file path (e.g., '/path/to/output_3.png')
        """
        name_parts = base_path.rsplit(".", 1)
        if len(name_parts) == 2:
            return f"{name_parts[0]}_{idx}.{name_parts[1]}"
        return f"{base_path}_{idx}"
