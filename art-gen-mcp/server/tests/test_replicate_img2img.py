"""Tests for Replicate img2img generation.

This module tests the ReplicateImg2ImgGenerator class covering:
- Successful image editing with various models
- Input validation (missing image, missing model, invalid strength)
- Output processing (FileOutput objects, iterables)
- Image parameter name detection based on model
- Strength parameter handling
"""

import os

# Ensure src directory is in path for imports
import sys
from pathlib import Path
from unittest.mock import MagicMock

import pytest

sys.path.insert(0, str(Path(__file__).parent.parent / "src"))

from art_gen_mcp.exceptions import (
    FileError,
    GenerationError,
    ValidationError,
)
from art_gen_mcp.generators.replicate_img2img import ReplicateImg2ImgGenerator


class TestReplicateImg2ImgGenerator:
    """Test suite for ReplicateImg2ImgGenerator."""

    @pytest.fixture
    def generator(self, mock_replicate_client, temp_dir):
        """Create a ReplicateImg2ImgGenerator instance with mocked client."""
        return ReplicateImg2ImgGenerator(mock_replicate_client, temp_dir)

    @pytest.fixture
    def valid_params(self, temp_image_file):
        """Standard valid parameters for img2img generation."""
        return {
            "image": temp_image_file,
            "prompt": "Make it look like a watercolor painting",
            "model": "stability-ai/stable-diffusion-img2img",
            "output_file_name": "output.png",
        }

    @pytest.mark.asyncio
    async def test_generate_success(
        self, generator, mock_replicate_client, mock_file_output, valid_params
    ):
        """Test successful img2img generation.

        Verifies that when the API returns a FileOutput, the generator
        correctly processes and saves it.
        """
        # Set up mock to return FileOutput
        mock_file_output.read.return_value = b"fake_edited_image_data"
        mock_replicate_client.async_run.return_value = mock_file_output

        result = await generator.generate(**valid_params)

        # Verify API was called with correct parameters
        mock_replicate_client.async_run.assert_called_once()
        call_args = mock_replicate_client.async_run.call_args

        assert call_args[0][0] == valid_params["model"]
        assert "prompt" in call_args.kwargs["input"]
        assert call_args.kwargs["input"]["prompt"] == valid_params["prompt"]
        # Should have image parameter
        assert "image" in call_args.kwargs["input"]

        # Verify result
        assert result.success is True
        assert result.model == valid_params["model"]
        assert result.prompt == valid_params["prompt"]
        assert len(result.saved_files) == 1
        assert result.strength == 0.75  # default strength
        assert result.input_image is not None

    @pytest.mark.asyncio
    async def test_generate_with_custom_strength(
        self, generator, mock_replicate_client, mock_file_output, valid_params
    ):
        """Test img2img generation with custom strength parameter."""
        mock_file_output.read.return_value = b"fake_image_data"
        mock_replicate_client.async_run.return_value = mock_file_output

        params = valid_params.copy()
        params["strength"] = 0.5

        result = await generator.generate(**params)

        # Verify strength was passed
        call_args = mock_replicate_client.async_run.call_args
        assert call_args.kwargs["input"]["prompt_strength"] == 0.5

        # Verify result has correct strength
        assert result.strength == 0.5

    @pytest.mark.asyncio
    async def test_validate_missing_image(self, generator, valid_params):
        """Test validation error when image parameter is missing."""
        params = valid_params.copy()
        params["image"] = ""

        with pytest.raises(ValidationError) as exc_info:
            await generator.generate(**params)

        error = exc_info.value
        assert "image" in str(error).lower()
        assert "required" in str(error).lower()

    @pytest.mark.asyncio
    async def test_validate_missing_model(self, generator, valid_params):
        """Test validation error when model parameter is missing."""
        params = valid_params.copy()
        params["model"] = ""

        with pytest.raises(ValidationError) as exc_info:
            await generator.generate(**params)

        error = exc_info.value
        assert "model" in str(error).lower()
        assert "required" in str(error).lower()

    @pytest.mark.asyncio
    async def test_validate_invalid_strength_too_low(self, generator, valid_params):
        """Test validation error when strength is below 0.0."""
        params = valid_params.copy()
        params["strength"] = -0.5

        with pytest.raises(ValidationError) as exc_info:
            await generator.generate(**params)

        error = exc_info.value
        assert "strength" in str(error).lower()

    @pytest.mark.asyncio
    async def test_validate_invalid_strength_too_high(self, generator, valid_params):
        """Test validation error when strength is above 1.0."""
        params = valid_params.copy()
        params["strength"] = 1.5

        with pytest.raises(ValidationError) as exc_info:
            await generator.generate(**params)

        error = exc_info.value
        assert "strength" in str(error).lower()

    @pytest.mark.asyncio
    async def test_file_not_found(self, generator, valid_params):
        """Test FileError when input image doesn't exist."""
        params = valid_params.copy()
        params["image"] = "/nonexistent/path/image.png"

        with pytest.raises(FileError) as exc_info:
            await generator.generate(**params)

        error = exc_info.value
        assert "not found" in str(error).lower()

    @pytest.mark.asyncio
    async def test_api_error_handling(
        self, generator, mock_replicate_client, valid_params
    ):
        """Test GenerationError when Replicate API fails."""
        mock_replicate_client.async_run.side_effect = Exception("API rate limit exceeded")

        with pytest.raises(GenerationError) as exc_info:
            await generator.generate(**valid_params)

        error = exc_info.value
        assert "API" in str(error) or "rate limit" in str(error).lower()


class TestImg2ImgParameterBuilding:
    """Test input parameter building for different models."""

    @pytest.fixture
    def generator(self, mock_replicate_client, temp_dir):
        """Create a ReplicateImg2ImgGenerator instance."""
        return ReplicateImg2ImgGenerator(mock_replicate_client, temp_dir)

    @pytest.mark.asyncio
    async def test_stable_diffusion_uses_image_param(
        self, generator, mock_replicate_client, mock_file_output, temp_image_file
    ):
        """Test that stable-diffusion-img2img uses 'image' parameter name."""
        mock_file_output.read.return_value = b"fake_data"
        mock_replicate_client.async_run.return_value = mock_file_output

        await generator.generate(
            image=temp_image_file,
            prompt="Test prompt",
            model="stability-ai/stable-diffusion-img2img",
            output_file_name="output.png",
        )

        call_args = mock_replicate_client.async_run.call_args
        # Should use 'image' parameter
        assert "image" in call_args.kwargs["input"]
        # Should use 'prompt_strength' for strength
        assert "prompt_strength" in call_args.kwargs["input"]

    @pytest.mark.asyncio
    async def test_custom_parameters_passed(
        self, generator, mock_replicate_client, mock_file_output, temp_image_file
    ):
        """Test that custom parameters are passed through to the model."""
        mock_file_output.read.return_value = b"fake_data"
        mock_replicate_client.async_run.return_value = mock_file_output

        custom_params = {
            "num_inference_steps": 30,
            "guidance_scale": 7.5,
        }

        await generator.generate(
            image=temp_image_file,
            prompt="Test prompt",
            model="stability-ai/stable-diffusion-img2img",
            output_file_name="output.png",
            parameters=custom_params,
        )

        call_args = mock_replicate_client.async_run.call_args
        model_input = call_args.kwargs["input"]

        # Verify custom parameters are in the input
        assert model_input["num_inference_steps"] == 30
        assert model_input["guidance_scale"] == 7.5


class TestImg2ImgOutputProcessing:
    """Test output processing for different return types."""

    @pytest.fixture
    def generator(self, mock_replicate_client, temp_dir):
        """Create a ReplicateImg2ImgGenerator instance."""
        return ReplicateImg2ImgGenerator(mock_replicate_client, temp_dir)

    @pytest.mark.asyncio
    async def test_single_file_output(
        self, generator, mock_replicate_client, temp_image_file, temp_dir
    ):
        """Test processing a single FileOutput object."""
        # Create mock FileOutput
        mock_output = MagicMock()
        mock_output.read.return_value = b"fake_edited_image_data_12345"
        mock_replicate_client.async_run.return_value = mock_output

        result = await generator.generate(
            image=temp_image_file,
            prompt="Test prompt",
            model="stability-ai/stable-diffusion-img2img",
            output_file_name="output.png",
        )

        # Verify read() was called
        mock_output.read.assert_called_once()

        # Verify file was saved
        assert len(result.saved_files) == 1
        saved_file = result.saved_files[0]
        assert os.path.exists(saved_file)

        # Verify file content
        with open(saved_file, "rb") as f:
            content = f.read()
            assert content == b"fake_edited_image_data_12345"

    @pytest.mark.asyncio
    async def test_iterable_output(
        self, generator, mock_replicate_client, temp_image_file, temp_dir
    ):
        """Test processing iterable output with multiple files."""
        # Create mock FileOutput objects
        mock_output_1 = MagicMock()
        mock_output_1.read.return_value = b"fake_image_1"

        mock_output_2 = MagicMock()
        mock_output_2.read.return_value = b"fake_image_2"

        mock_replicate_client.async_run.return_value = [mock_output_1, mock_output_2]

        result = await generator.generate(
            image=temp_image_file,
            prompt="Test prompt",
            model="stability-ai/stable-diffusion-img2img",
            output_file_name="output.png",
        )

        # Verify both files were saved
        assert len(result.saved_files) == 2

        # Verify both files exist and have correct content
        with open(result.saved_files[0], "rb") as f:
            assert f.read() == b"fake_image_1"
        with open(result.saved_files[1], "rb") as f:
            assert f.read() == b"fake_image_2"


class TestImg2ImgStrengthParameter:
    """Test strength parameter handling for different models."""

    @pytest.fixture
    def generator(self, mock_replicate_client, temp_dir):
        """Create a ReplicateImg2ImgGenerator instance."""
        return ReplicateImg2ImgGenerator(mock_replicate_client, temp_dir)

    def test_get_strength_param_name_stable_diffusion(self, generator):
        """Test strength param name for stable-diffusion models."""
        name = generator._get_strength_param_name("stability-ai/stable-diffusion-img2img")
        assert name == "prompt_strength"

    def test_get_strength_param_name_photomaker(self, generator):
        """Test strength param name for photomaker."""
        name = generator._get_strength_param_name("tencent/photomaker")
        assert name == "style_strength_ratio"

    def test_get_strength_param_name_flux_2_pro(self, generator):
        """Test that flux-2-pro returns None (no strength parameter)."""
        name = generator._get_strength_param_name("black-forest-labs/flux-2-pro")
        assert name is None

    def test_get_strength_param_name_nano_banana_pro(self, generator):
        """Test that nano-banana-pro returns None (no strength parameter)."""
        name = generator._get_strength_param_name("google/nano-banana-pro")
        assert name is None

    def test_get_strength_param_name_p_image_edit(self, generator):
        """Test that p-image-edit returns None (no strength parameter)."""
        name = generator._get_strength_param_name("prunaai/p-image-edit")
        assert name is None

    @pytest.mark.asyncio
    async def test_strength_in_parameters_not_overwritten(
        self, generator, mock_replicate_client, mock_file_output, temp_image_file
    ):
        """Test that strength specified in parameters is not overwritten."""
        mock_file_output.read.return_value = b"fake_data"
        mock_replicate_client.async_run.return_value = mock_file_output

        # Specify prompt_strength in parameters
        custom_params = {"prompt_strength": 0.3}

        await generator.generate(
            image=temp_image_file,
            prompt="Test prompt",
            model="stability-ai/stable-diffusion-img2img",
            output_file_name="output.png",
            strength=0.8,  # This should be ignored since prompt_strength is in params
            parameters=custom_params,
        )

        call_args = mock_replicate_client.async_run.call_args
        model_input = call_args.kwargs["input"]

        # Should use the value from parameters, not the strength argument
        assert model_input["prompt_strength"] == 0.3


class TestImg2ImgArrayParameters:
    """Test array parameter handling for models that expect image arrays."""

    @pytest.fixture
    def generator(self, mock_replicate_client, temp_dir):
        """Create a ReplicateImg2ImgGenerator instance."""
        return ReplicateImg2ImgGenerator(mock_replicate_client, temp_dir)

    @pytest.mark.asyncio
    async def test_flux_2_pro_wraps_image_in_array(
        self, generator, mock_replicate_client, mock_file_output, temp_image_file
    ):
        """Test that flux-2-pro receives image wrapped in array."""
        mock_file_output.read.return_value = b"fake_data"
        mock_replicate_client.async_run.return_value = mock_file_output

        await generator.generate(
            image=temp_image_file,
            prompt="Test prompt",
            model="black-forest-labs/flux-2-pro",
            output_file_name="output.png",
        )

        call_args = mock_replicate_client.async_run.call_args
        model_input = call_args.kwargs["input"]

        # Should use 'input_images' parameter as array
        assert "input_images" in model_input
        assert isinstance(model_input["input_images"], list)
        assert len(model_input["input_images"]) == 1

    @pytest.mark.asyncio
    async def test_nano_banana_pro_wraps_image_in_array(
        self, generator, mock_replicate_client, mock_file_output, temp_image_file
    ):
        """Test that nano-banana-pro receives image wrapped in array."""
        mock_file_output.read.return_value = b"fake_data"
        mock_replicate_client.async_run.return_value = mock_file_output

        await generator.generate(
            image=temp_image_file,
            prompt="Test prompt",
            model="google/nano-banana-pro",
            output_file_name="output.png",
        )

        call_args = mock_replicate_client.async_run.call_args
        model_input = call_args.kwargs["input"]

        # Should use 'image_input' parameter as array
        assert "image_input" in model_input
        assert isinstance(model_input["image_input"], list)
        assert len(model_input["image_input"]) == 1

    @pytest.mark.asyncio
    async def test_p_image_edit_wraps_image_in_array(
        self, generator, mock_replicate_client, mock_file_output, temp_image_file
    ):
        """Test that p-image-edit receives image wrapped in array."""
        mock_file_output.read.return_value = b"fake_data"
        mock_replicate_client.async_run.return_value = mock_file_output

        await generator.generate(
            image=temp_image_file,
            prompt="Test prompt",
            model="prunaai/p-image-edit",
            output_file_name="output.png",
        )

        call_args = mock_replicate_client.async_run.call_args
        model_input = call_args.kwargs["input"]

        # Should use 'images' parameter as array
        assert "images" in model_input
        assert isinstance(model_input["images"], list)
        assert len(model_input["images"]) == 1
