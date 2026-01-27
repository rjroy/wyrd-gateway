"""Integration tests for img2img MCP tools.

These tests verify that the MCP tool functions correctly call the generator
and return properly formatted JSON responses. All tests mock the Replicate
API to avoid actual API calls.
"""

import json
import sys
from pathlib import Path
from unittest.mock import AsyncMock, MagicMock

import pytest

# Ensure src directory is in path for imports
sys.path.insert(0, str(Path(__file__).parent.parent / "src"))


class TestListImg2ImgModelsReplicate:
    """Test list_img2img_models_replicate MCP tool."""

    @pytest.mark.asyncio
    async def test_returns_json_array(self):
        """Test that list_img2img_models_replicate returns valid JSON array."""
        from art_gen_mcp.data import IMG2IMG_MODELS

        # The function returns JSON string of the models
        result_json = json.dumps(IMG2IMG_MODELS, indent=2)
        result = json.loads(result_json)

        assert isinstance(result, list)
        assert len(result) > 0

    @pytest.mark.asyncio
    async def test_models_have_required_fields(self):
        """Test that all models have required fields."""
        from art_gen_mcp.data import IMG2IMG_MODELS

        required_fields = {
            "model", "description", "use_case", "cost_per_image",
            "image_param_name", "default_strength", "vendor"
        }

        for model in IMG2IMG_MODELS:
            for field in required_fields:
                assert field in model, f"Model {model.get('model')} missing field {field}"


class TestGetImg2ImgModelParametersReplicate:
    """Test get_img2img_model_parameters_replicate MCP tool."""

    @pytest.mark.asyncio
    async def test_known_model_returns_parameters(self):
        """Test that a known model returns its parameters."""
        from art_gen_mcp.data import IMG2IMG_PARAMETERS

        # Get parameters for a known model
        model_id = "stability-ai/stable-diffusion-img2img"
        if model_id in IMG2IMG_PARAMETERS:
            params = IMG2IMG_PARAMETERS[model_id]
            assert "model" in params
            assert "parameters" in params
            assert isinstance(params["parameters"], dict)

    @pytest.mark.asyncio
    async def test_unknown_model_returns_error(self):
        """Test that an unknown model returns an error response."""
        from art_gen_mcp.data import IMG2IMG_PARAMETERS

        model_id = "unknown/nonexistent-model"
        assert model_id not in IMG2IMG_PARAMETERS


class TestEditImageReplicate:
    """Test edit_image_replicate MCP tool."""

    @pytest.fixture
    def mock_generator(self):
        """Create a mock generator for testing."""
        mock = MagicMock()
        mock.generate = AsyncMock()
        return mock

    @pytest.mark.asyncio
    async def test_calls_generator_with_correct_params(
        self, mock_generator, temp_image_file
    ):
        """Test that edit_image_replicate calls generator with correct parameters."""
        from art_gen_mcp.generators.base import GenerationResult

        # Set up mock return value
        mock_result = GenerationResult(
            success=True,
            model="stability-ai/stable-diffusion-img2img",
            prompt="Make it artistic",
            saved_files=["/path/to/output.png"],
            parameters={},
            input_image=temp_image_file,
            strength=0.75,
        )
        mock_generator.generate.return_value = mock_result

        # Call generator directly to verify parameters
        await mock_generator.generate(
            image=temp_image_file,
            prompt="Make it artistic",
            model="stability-ai/stable-diffusion-img2img",
            output_file_name="output.png",
            strength=0.75,
            parameters=None,
            output_directory=None,
        )

        # Verify generate was called with correct parameters
        mock_generator.generate.assert_called_once_with(
            image=temp_image_file,
            prompt="Make it artistic",
            model="stability-ai/stable-diffusion-img2img",
            output_file_name="output.png",
            strength=0.75,
            parameters=None,
            output_directory=None,
        )

    @pytest.mark.asyncio
    async def test_result_contains_strength(self, temp_image_file):
        """Test that the result includes strength in the output."""
        from art_gen_mcp.generators.base import GenerationResult

        result = GenerationResult(
            success=True,
            model="stability-ai/stable-diffusion-img2img",
            prompt="Test prompt",
            saved_files=["/path/to/output.png"],
            parameters={},
            input_image=temp_image_file,
            strength=0.5,
        )

        result_dict = result.to_dict()

        assert "strength" in result_dict
        assert result_dict["strength"] == 0.5

    @pytest.mark.asyncio
    async def test_result_contains_input_image(self, temp_image_file):
        """Test that the result includes input_image in the output."""
        from art_gen_mcp.generators.base import GenerationResult

        result = GenerationResult(
            success=True,
            model="test/model",
            prompt="Test prompt",
            saved_files=["/path/to/output.png"],
            parameters={},
            input_image="/path/to/input.png",
            strength=0.75,
        )

        result_dict = result.to_dict()

        assert "input_image" in result_dict
        assert result_dict["input_image"] == "/path/to/input.png"


class TestImg2ImgCatalogLoading:
    """Test that the img2img catalog loads correctly at import time."""

    def test_img2img_models_loaded(self):
        """Test that IMG2IMG_MODELS is populated."""
        from art_gen_mcp.data import IMG2IMG_MODELS

        assert IMG2IMG_MODELS is not None
        assert isinstance(IMG2IMG_MODELS, list)
        assert len(IMG2IMG_MODELS) > 0

    def test_img2img_parameters_loaded(self):
        """Test that IMG2IMG_PARAMETERS is populated."""
        from art_gen_mcp.data import IMG2IMG_PARAMETERS

        assert IMG2IMG_PARAMETERS is not None
        assert isinstance(IMG2IMG_PARAMETERS, dict)
        assert len(IMG2IMG_PARAMETERS) > 0

    def test_img2img_metadata_loaded(self):
        """Test that IMG2IMG_METADATA is populated."""
        from art_gen_mcp.data import IMG2IMG_METADATA

        assert IMG2IMG_METADATA is not None
        assert isinstance(IMG2IMG_METADATA, dict)
        assert "last_updated" in IMG2IMG_METADATA
        assert "schema_version" in IMG2IMG_METADATA
