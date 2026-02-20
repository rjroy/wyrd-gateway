"""Replicate-based background removal.

This module provides the ReplicateRemoveBgGenerator class for removing
backgrounds from images using Replicate's cloud API (RMBG 2.0).

The generator handles:
- Async API calls to Replicate
- Input image conversion to data URI
- Output processing and file saving (always PNG for transparency)
- Path resolution relative to the invoke directory
"""

from __future__ import annotations

import logging
import os
from typing import TYPE_CHECKING, Any

if TYPE_CHECKING:
    from replicate import Client

from art_gen_mcp.exceptions import GenerationError, ValidationError
from art_gen_mcp.generators.base import GenerationResult
from art_gen_mcp.utils.file_utils import get_next_available_path, resolve_output_path
from art_gen_mcp.utils.image_utils import image_to_data_uri, replace_extension
from art_gen_mcp.utils.logging_utils import RequestContext

logger = logging.getLogger("art-gen-mcp.generators.replicate_remove_bg")


class ReplicateRemoveBgGenerator:
    """Background removal generator using Replicate's cloud API.

    Wraps the Replicate API to remove backgrounds from images using
    RMBG 2.0. Output is always PNG (transparency requires it).

    Attributes:
        _client: The Replicate client instance for API calls.
        _invoke_dir: Base directory for resolving relative output paths.
    """

    def __init__(self, client: Client, invoke_dir: str):
        self._client = client
        self._invoke_dir = invoke_dir

    async def generate(
        self,
        image: str,
        model: str,
        output_file_name: str,
        parameters: dict[str, Any] | None = None,
        output_directory: str | None = None,
    ) -> GenerationResult:
        """Remove background from an image using Replicate.

        Args:
            image: Path to input image file (PNG, JPG, JPEG, or WebP)
            model: The Replicate model to use
            output_file_name: File name to save the output image
            parameters: Additional model-specific parameters (e.g. preserve_alpha)
            output_directory: Directory to save the output file (overrides invoke_dir)

        Returns:
            GenerationResult with saved file paths

        Raises:
            ValidationError: If required parameters are missing or invalid.
            GenerationError: If the Replicate API call fails.
        """
        if parameters is None:
            parameters = {}

        self._validate_inputs(image, model, output_file_name)

        if output_directory:
            if os.path.isabs(output_directory):
                base_dir = output_directory
            else:
                base_dir = os.path.join(self._invoke_dir, output_directory)
        else:
            base_dir = self._invoke_dir

        with RequestContext(
            operation="replicate_remove_bg",
            logger=logger,
            model=model,
        ) as ctx:
            ctx.log_start(image=image, output=output_file_name)

            # Force .png extension since background removal produces transparency
            abs_output_path = resolve_output_path(output_file_name, base_dir)
            requested_ext = os.path.splitext(abs_output_path)[1].lower()
            if requested_ext != ".png":
                abs_output_path = replace_extension(abs_output_path, ".png")
                ctx.log_debug(
                    "Correcting extension to .png for transparency",
                    requested=requested_ext,
                )

            # Convert input image to data URI
            image_data_uri = image_to_data_uri(image)
            ctx.log_debug("Converted input image to data URI")

            model_input: dict[str, Any] = {"image": image_data_uri, **parameters}
            ctx.log_debug("Prepared model input", param_keys=list(model_input.keys()))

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
                    cause=e,
                )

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
                prompt="",
                saved_files=saved_files,
                parameters=parameters,
                input_image=image,
            )

            ctx.log_success(
                saved_files=len(saved_files),
                first_file=saved_files[0] if saved_files else None,
            )
            return result

    def _validate_inputs(self, image: str, model: str, output_file_name: str) -> None:
        if not image:
            raise ValidationError(
                "image is required - provide a path to the input image",
                parameter="image",
            )

        if not model:
            raise ValidationError(
                "model is required - call list_remove_bg_models_replicate to see available models",
                parameter="model",
            )

        if not output_file_name:
            raise ValidationError(
                "output_file_name is required",
                parameter="output_file_name",
            )

    def _process_output(
        self,
        output: Any,
        abs_output_path: str,
        ctx: RequestContext,
    ) -> list[str]:
        """Process Replicate output and save file.

        Background removal returns a single image. Handles both FileOutput
        objects (with read() method) and iterable outputs.

        Args:
            output: The output from Replicate API.
            abs_output_path: Absolute path for the output file.
            ctx: Request context for logging.

        Returns:
            List of absolute paths to saved files.
        """
        saved_files: list[str] = []

        # Case 1: Single FileOutput object with read() method
        if hasattr(output, "read"):
            ctx.log_debug("Processing FileOutput object with read() method")
            data = output.read()

            final_path, used_idx = get_next_available_path(abs_output_path)

            with open(final_path, "wb") as f:
                f.write(data)

            ctx.log_progress(f"Saved {len(data)} bytes", path=final_path, index=used_idx)
            saved_files.append(final_path)

        # Case 2: Iterable of outputs
        elif hasattr(output, "__iter__") and not isinstance(output, str):
            ctx.log_debug("Processing iterable output")
            for item in output:
                if hasattr(item, "read"):
                    data = item.read()
                elif isinstance(item, bytes):
                    data = item
                else:
                    ctx.log_warning("Unknown item type in output", item_type=type(item).__name__)
                    continue

                final_path, used_idx = get_next_available_path(abs_output_path)
                with open(final_path, "wb") as f:
                    f.write(data)
                ctx.log_debug("Saved file", path=final_path, bytes=len(data))
                saved_files.append(final_path)
        else:
            ctx.log_warning(
                "Unexpected output type",
                output_type=type(output).__name__,
                output_value=str(output)[:200],
            )

        return saved_files
