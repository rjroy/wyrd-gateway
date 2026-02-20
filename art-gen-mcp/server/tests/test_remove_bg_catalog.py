"""Unit tests for validate_remove_bg_model_catalog() function."""

import pytest
from art_gen_mcp.data import validate_remove_bg_model_catalog


class TestValidateRemoveBgModelCatalog:
    """Test suite for remove-bg model catalog validation."""

    def test_valid_catalog_passes_validation(self):
        """Test that a valid catalog passes validation without errors."""
        valid_catalog = {
            "metadata": {
                "last_updated": "2026-02-20",
                "data_source": "https://example.com",
                "schema_version": "1.0"
            },
            "models": [
                {
                    "model": "bria/remove-background",
                    "description": "Background removal model",
                    "cost_per_image": 0.01,
                    "vendor": "Bria AI"
                }
            ],
            "parameters": {
                "bria/remove-background": {
                    "model": "bria/remove-background",
                    "parameters": {
                        "image": {
                            "type": "string",
                            "description": "Input image"
                        }
                    }
                }
            }
        }

        validate_remove_bg_model_catalog(valid_catalog)

    def test_missing_top_level_keys_raises_error(self):
        catalog = {
            "metadata": {},
            "parameters": {}
        }

        with pytest.raises(ValueError, match="Missing required top-level keys"):
            validate_remove_bg_model_catalog(catalog)

    def test_missing_metadata_fields_raises_error(self):
        catalog = {
            "metadata": {
                "last_updated": "2026-02-20"
            },
            "models": [],
            "parameters": {}
        }

        with pytest.raises(ValueError, match="Missing required metadata keys"):
            validate_remove_bg_model_catalog(catalog)

    def test_empty_models_array_raises_error(self):
        catalog = {
            "metadata": {
                "last_updated": "2026-02-20",
                "data_source": "https://example.com",
                "schema_version": "1.0"
            },
            "models": [],
            "parameters": {}
        }

        with pytest.raises(ValueError, match="'models' array cannot be empty"):
            validate_remove_bg_model_catalog(catalog)

    def test_models_not_array_raises_error(self):
        catalog = {
            "metadata": {
                "last_updated": "2026-02-20",
                "data_source": "https://example.com",
                "schema_version": "1.0"
            },
            "models": "not an array",
            "parameters": {}
        }

        with pytest.raises(ValueError, match="'models' must be an array"):
            validate_remove_bg_model_catalog(catalog)

    def test_missing_required_model_fields_raises_error(self):
        catalog = {
            "metadata": {
                "last_updated": "2026-02-20",
                "data_source": "https://example.com",
                "schema_version": "1.0"
            },
            "models": [
                {
                    "model": "test/model",
                    "description": "Test"
                    # Missing cost_per_image, vendor
                }
            ],
            "parameters": {}
        }

        with pytest.raises(ValueError, match="missing fields"):
            validate_remove_bg_model_catalog(catalog)

    def test_non_string_model_id_raises_error(self):
        catalog = {
            "metadata": {
                "last_updated": "2026-02-20",
                "data_source": "https://example.com",
                "schema_version": "1.0"
            },
            "models": [
                {
                    "model": 12345,
                    "description": "Test",
                    "cost_per_image": 0.01,
                    "vendor": "Test"
                }
            ],
            "parameters": {}
        }

        with pytest.raises(ValueError, match="non-string model ID"):
            validate_remove_bg_model_catalog(catalog)

    def test_non_string_description_raises_error(self):
        catalog = {
            "metadata": {
                "last_updated": "2026-02-20",
                "data_source": "https://example.com",
                "schema_version": "1.0"
            },
            "models": [
                {
                    "model": "test/model",
                    "description": 12345,
                    "cost_per_image": 0.01,
                    "vendor": "Test"
                }
            ],
            "parameters": {}
        }

        with pytest.raises(ValueError, match="non-string description"):
            validate_remove_bg_model_catalog(catalog)

    def test_non_numeric_cost_raises_error(self):
        catalog = {
            "metadata": {
                "last_updated": "2026-02-20",
                "data_source": "https://example.com",
                "schema_version": "1.0"
            },
            "models": [
                {
                    "model": "test/model",
                    "description": "Test",
                    "cost_per_image": "cheap",
                    "vendor": "Test"
                }
            ],
            "parameters": {}
        }

        with pytest.raises(ValueError, match="non-numeric cost_per_image"):
            validate_remove_bg_model_catalog(catalog)

    def test_non_string_vendor_raises_error(self):
        catalog = {
            "metadata": {
                "last_updated": "2026-02-20",
                "data_source": "https://example.com",
                "schema_version": "1.0"
            },
            "models": [
                {
                    "model": "test/model",
                    "description": "Test",
                    "cost_per_image": 0.01,
                    "vendor": 12345
                }
            ],
            "parameters": {}
        }

        with pytest.raises(ValueError, match="non-string vendor"):
            validate_remove_bg_model_catalog(catalog)

    def test_model_not_object_raises_error(self):
        catalog = {
            "metadata": {
                "last_updated": "2026-02-20",
                "data_source": "https://example.com",
                "schema_version": "1.0"
            },
            "models": ["not an object"],
            "parameters": {}
        }

        with pytest.raises(ValueError, match="Model at index 0 is not an object"):
            validate_remove_bg_model_catalog(catalog)

    def test_parameters_not_object_raises_error(self):
        catalog = {
            "metadata": {
                "last_updated": "2026-02-20",
                "data_source": "https://example.com",
                "schema_version": "1.0"
            },
            "models": [
                {
                    "model": "test/model",
                    "description": "Test",
                    "cost_per_image": 0.01,
                    "vendor": "Test"
                }
            ],
            "parameters": "not an object"
        }

        with pytest.raises(ValueError, match="'parameters' must be an object"):
            validate_remove_bg_model_catalog(catalog)

    def test_parameter_entry_missing_model_field_raises_error(self):
        catalog = {
            "metadata": {
                "last_updated": "2026-02-20",
                "data_source": "https://example.com",
                "schema_version": "1.0"
            },
            "models": [
                {
                    "model": "test/model",
                    "description": "Test",
                    "cost_per_image": 0.01,
                    "vendor": "Test"
                }
            ],
            "parameters": {
                "test/model": {
                    "parameters": {}
                }
            }
        }

        with pytest.raises(ValueError, match="missing 'model' field"):
            validate_remove_bg_model_catalog(catalog)

    def test_parameter_entry_missing_parameters_field_raises_error(self):
        catalog = {
            "metadata": {
                "last_updated": "2026-02-20",
                "data_source": "https://example.com",
                "schema_version": "1.0"
            },
            "models": [
                {
                    "model": "test/model",
                    "description": "Test",
                    "cost_per_image": 0.01,
                    "vendor": "Test"
                }
            ],
            "parameters": {
                "test/model": {
                    "model": "test/model"
                }
            }
        }

        with pytest.raises(ValueError, match="missing 'parameters' field"):
            validate_remove_bg_model_catalog(catalog)

    def test_parameter_entry_not_object_raises_error(self):
        catalog = {
            "metadata": {
                "last_updated": "2026-02-20",
                "data_source": "https://example.com",
                "schema_version": "1.0"
            },
            "models": [
                {
                    "model": "test/model",
                    "description": "Test",
                    "cost_per_image": 0.01,
                    "vendor": "Test"
                }
            ],
            "parameters": {
                "test/model": "not an object"
            }
        }

        with pytest.raises(ValueError, match="Parameters for 'test/model' is not an object"):
            validate_remove_bg_model_catalog(catalog)

    def test_parameter_parameters_field_not_object_raises_error(self):
        catalog = {
            "metadata": {
                "last_updated": "2026-02-20",
                "data_source": "https://example.com",
                "schema_version": "1.0"
            },
            "models": [
                {
                    "model": "test/model",
                    "description": "Test",
                    "cost_per_image": 0.01,
                    "vendor": "Test"
                }
            ],
            "parameters": {
                "test/model": {
                    "model": "test/model",
                    "parameters": "not an object"
                }
            }
        }

        with pytest.raises(ValueError, match="has non-object 'parameters' field"):
            validate_remove_bg_model_catalog(catalog)

    def test_numeric_cost_accepts_int_and_float(self):
        """Test that cost_per_image accepts both int and float values."""
        for cost in [1, 0.01]:
            catalog = {
                "metadata": {
                    "last_updated": "2026-02-20",
                    "data_source": "https://example.com",
                    "schema_version": "1.0"
                },
                "models": [
                    {
                        "model": "test/model",
                        "description": "Test",
                        "cost_per_image": cost,
                        "vendor": "Test"
                    }
                ],
                "parameters": {
                    "test/model": {
                        "model": "test/model",
                        "parameters": {}
                    }
                }
            }

            validate_remove_bg_model_catalog(catalog)
