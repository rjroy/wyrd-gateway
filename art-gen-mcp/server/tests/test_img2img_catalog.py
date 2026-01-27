"""Unit tests for validate_img2img_model_catalog() function."""

import pytest

from art_gen_mcp.data import validate_img2img_model_catalog


class TestValidateImg2ImgModelCatalog:
    """Test suite for img2img model catalog validation."""

    def test_valid_catalog_passes_validation(self):
        """Test that a valid catalog passes validation without errors."""
        valid_catalog = {
            "metadata": {
                "last_updated": "2025-01-27",
                "data_source": "https://example.com",
                "schema_version": "1.0"
            },
            "models": [
                {
                    "model": "test/model-1",
                    "description": "Test model description",
                    "use_case": "general",
                    "cost_per_image": 0.005,
                    "image_param_name": "image",
                    "default_strength": 0.75,
                    "vendor": "TestVendor"
                }
            ],
            "parameters": {
                "test/model-1": {
                    "model": "test/model-1",
                    "parameters": {
                        "prompt": {
                            "type": "string",
                            "description": "Test prompt"
                        }
                    }
                }
            }
        }

        # Should not raise any exception
        validate_img2img_model_catalog(valid_catalog)

    def test_missing_top_level_keys_raises_error(self):
        """Test that missing required top-level keys raises ValueError."""
        catalog = {
            "metadata": {},
            "parameters": {}
        }

        with pytest.raises(ValueError, match="Missing required top-level keys"):
            validate_img2img_model_catalog(catalog)

    def test_missing_metadata_fields_raises_error(self):
        """Test that missing metadata fields raises ValueError."""
        catalog = {
            "metadata": {
                "last_updated": "2025-01-27"
            },
            "models": [],
            "parameters": {}
        }

        with pytest.raises(ValueError, match="Missing required metadata keys"):
            validate_img2img_model_catalog(catalog)

    def test_empty_models_array_raises_error(self):
        """Test that empty models array raises ValueError."""
        catalog = {
            "metadata": {
                "last_updated": "2025-01-27",
                "data_source": "https://example.com",
                "schema_version": "1.0"
            },
            "models": [],
            "parameters": {}
        }

        with pytest.raises(ValueError, match="'models' array cannot be empty"):
            validate_img2img_model_catalog(catalog)

    def test_models_not_array_raises_error(self):
        """Test that non-array models field raises ValueError."""
        catalog = {
            "metadata": {
                "last_updated": "2025-01-27",
                "data_source": "https://example.com",
                "schema_version": "1.0"
            },
            "models": "not an array",
            "parameters": {}
        }

        with pytest.raises(ValueError, match="'models' must be an array"):
            validate_img2img_model_catalog(catalog)

    def test_missing_required_model_fields_raises_error(self):
        """Test that missing required model fields raises ValueError."""
        catalog = {
            "metadata": {
                "last_updated": "2025-01-27",
                "data_source": "https://example.com",
                "schema_version": "1.0"
            },
            "models": [
                {
                    "model": "test/model-1",
                    "description": "Test model",
                }
            ],
            "parameters": {}
        }

        with pytest.raises(ValueError, match="missing fields"):
            validate_img2img_model_catalog(catalog)

    def test_invalid_use_case_raises_error(self):
        """Test that invalid use_case value raises ValueError."""
        catalog = {
            "metadata": {
                "last_updated": "2025-01-27",
                "data_source": "https://example.com",
                "schema_version": "1.0"
            },
            "models": [
                {
                    "model": "test/model-1",
                    "description": "Test model",
                    "use_case": "invalid_use_case",
                    "cost_per_image": 0.005,
                    "image_param_name": "image",
                    "default_strength": 0.75,
                    "vendor": "TestVendor"
                }
            ],
            "parameters": {}
        }

        with pytest.raises(ValueError, match="invalid use_case"):
            validate_img2img_model_catalog(catalog)

    def test_all_valid_use_cases_pass_validation(self):
        """Test that all valid use_case values pass validation."""
        valid_use_cases = ["general", "portrait", "variation", "style_transfer", "inpainting"]

        for use_case in valid_use_cases:
            catalog = {
                "metadata": {
                    "last_updated": "2025-01-27",
                    "data_source": "https://example.com",
                    "schema_version": "1.0"
                },
                "models": [
                    {
                        "model": f"test/model-{use_case}",
                        "description": "Test model",
                        "use_case": use_case,
                        "cost_per_image": 0.005,
                        "image_param_name": "image",
                        "default_strength": 0.75,
                        "vendor": "TestVendor"
                    }
                ],
                "parameters": {
                    f"test/model-{use_case}": {
                        "model": f"test/model-{use_case}",
                        "parameters": {}
                    }
                }
            }

            # Should not raise any exception
            validate_img2img_model_catalog(catalog)

    def test_non_string_model_id_raises_error(self):
        """Test that non-string model ID raises ValueError."""
        catalog = {
            "metadata": {
                "last_updated": "2025-01-27",
                "data_source": "https://example.com",
                "schema_version": "1.0"
            },
            "models": [
                {
                    "model": 12345,
                    "description": "Test model",
                    "use_case": "general",
                    "cost_per_image": 0.005,
                    "image_param_name": "image",
                    "default_strength": 0.75,
                    "vendor": "TestVendor"
                }
            ],
            "parameters": {}
        }

        with pytest.raises(ValueError, match="non-string model ID"):
            validate_img2img_model_catalog(catalog)

    def test_non_numeric_cost_raises_error(self):
        """Test that non-numeric cost_per_image raises ValueError."""
        catalog = {
            "metadata": {
                "last_updated": "2025-01-27",
                "data_source": "https://example.com",
                "schema_version": "1.0"
            },
            "models": [
                {
                    "model": "test/model-1",
                    "description": "Test model",
                    "use_case": "general",
                    "cost_per_image": "expensive",
                    "image_param_name": "image",
                    "default_strength": 0.75,
                    "vendor": "TestVendor"
                }
            ],
            "parameters": {}
        }

        with pytest.raises(ValueError, match="non-numeric cost_per_image"):
            validate_img2img_model_catalog(catalog)

    def test_non_string_image_param_name_raises_error(self):
        """Test that non-string image_param_name raises ValueError."""
        catalog = {
            "metadata": {
                "last_updated": "2025-01-27",
                "data_source": "https://example.com",
                "schema_version": "1.0"
            },
            "models": [
                {
                    "model": "test/model-1",
                    "description": "Test model",
                    "use_case": "general",
                    "cost_per_image": 0.005,
                    "image_param_name": 123,
                    "default_strength": 0.75,
                    "vendor": "TestVendor"
                }
            ],
            "parameters": {}
        }

        with pytest.raises(ValueError, match="non-string image_param_name"):
            validate_img2img_model_catalog(catalog)

    def test_non_numeric_default_strength_raises_error(self):
        """Test that non-numeric default_strength raises ValueError."""
        catalog = {
            "metadata": {
                "last_updated": "2025-01-27",
                "data_source": "https://example.com",
                "schema_version": "1.0"
            },
            "models": [
                {
                    "model": "test/model-1",
                    "description": "Test model",
                    "use_case": "general",
                    "cost_per_image": 0.005,
                    "image_param_name": "image",
                    "default_strength": "strong",
                    "vendor": "TestVendor"
                }
            ],
            "parameters": {}
        }

        with pytest.raises(ValueError, match="non-numeric default_strength"):
            validate_img2img_model_catalog(catalog)

    def test_parameters_not_object_raises_error(self):
        """Test that non-object parameters field raises ValueError."""
        catalog = {
            "metadata": {
                "last_updated": "2025-01-27",
                "data_source": "https://example.com",
                "schema_version": "1.0"
            },
            "models": [
                {
                    "model": "test/model-1",
                    "description": "Test model",
                    "use_case": "general",
                    "cost_per_image": 0.005,
                    "image_param_name": "image",
                    "default_strength": 0.75,
                    "vendor": "TestVendor"
                }
            ],
            "parameters": "not an object"
        }

        with pytest.raises(ValueError, match="'parameters' must be an object"):
            validate_img2img_model_catalog(catalog)

    def test_parameter_entry_missing_model_field_raises_error(self):
        """Test that parameter entry missing 'model' field raises ValueError."""
        catalog = {
            "metadata": {
                "last_updated": "2025-01-27",
                "data_source": "https://example.com",
                "schema_version": "1.0"
            },
            "models": [
                {
                    "model": "test/model-1",
                    "description": "Test model",
                    "use_case": "general",
                    "cost_per_image": 0.005,
                    "image_param_name": "image",
                    "default_strength": 0.75,
                    "vendor": "TestVendor"
                }
            ],
            "parameters": {
                "test/model-1": {
                    "parameters": {}
                }
            }
        }

        with pytest.raises(ValueError, match="missing 'model' field"):
            validate_img2img_model_catalog(catalog)

    def test_multiple_models_pass_validation(self):
        """Test that catalog with multiple valid models passes validation."""
        catalog = {
            "metadata": {
                "last_updated": "2025-01-27",
                "data_source": "https://example.com",
                "schema_version": "1.0"
            },
            "models": [
                {
                    "model": "test/model-1",
                    "description": "Test model 1",
                    "use_case": "general",
                    "cost_per_image": 0.005,
                    "image_param_name": "image",
                    "default_strength": 0.75,
                    "vendor": "TestVendor"
                },
                {
                    "model": "test/model-2",
                    "description": "Test model 2",
                    "use_case": "portrait",
                    "cost_per_image": 0.055,
                    "image_param_name": "input_image",
                    "default_strength": 0.8,
                    "vendor": "AnotherVendor"
                }
            ],
            "parameters": {
                "test/model-1": {
                    "model": "test/model-1",
                    "parameters": {}
                },
                "test/model-2": {
                    "model": "test/model-2",
                    "parameters": {}
                }
            }
        }

        # Should not raise any exception
        validate_img2img_model_catalog(catalog)

    def test_numeric_values_can_be_integers_or_floats(self):
        """Test that numeric fields accept both int and float values."""
        catalog = {
            "metadata": {
                "last_updated": "2025-01-27",
                "data_source": "https://example.com",
                "schema_version": "1.0"
            },
            "models": [
                {
                    "model": "test/model-1",
                    "description": "Test model",
                    "use_case": "general",
                    "cost_per_image": 0.005,  # float
                    "image_param_name": "image",
                    "default_strength": 1,  # int
                    "vendor": "TestVendor"
                }
            ],
            "parameters": {
                "test/model-1": {
                    "model": "test/model-1",
                    "parameters": {}
                }
            }
        }

        # Should not raise any exception
        validate_img2img_model_catalog(catalog)
