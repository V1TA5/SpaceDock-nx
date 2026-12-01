#!/usr/bin/env python3
"""
Generate OpenAPI specification from SpaceDock Flask app.
Inspects route definitions and generates a basic OpenAPI 3.0 spec.
"""
import json
import sys
import os
sys.path.insert(0, '/app/backend')

from SpaceDock.app import app

def generate_spec():
    """Generate OpenAPI spec from Flask app routes."""
    spec = {
        "openapi": "3.0.0",
        "info": {
            "title": "SpaceDock API",
            "description": "API for the SpaceDock mod hosting platform",
            "version": "1.0.0"
        },
        "servers": [
            {"url": "http://localhost:8080"}
        ],
        "paths": {}
    }

    # Inspect all routes
    for rule in app.url_map.iter_rules():
        if rule.endpoint == 'static':
            continue

        path = rule.rule
        methods = [m for m in rule.methods if m not in ['OPTIONS', 'HEAD']]

        if path not in spec["paths"]:
            spec["paths"][path] = {}

        for method in methods:
            spec["paths"][path][method.lower()] = {
                "tags": ["api"],
                "summary": f"{rule.endpoint}",
                "responses": {
                    "200": {
                        "description": "Success"
                    }
                }
            }

    return spec

if __name__ == "__main__":
    spec = generate_spec()
    output_dir = "/app/docs/generated/api"
    os.makedirs(output_dir, exist_ok=True)
    output_path = os.path.join(output_dir, "openapi.json")

    with open(output_path, 'w') as f:
        json.dump(spec, f, indent=2)

    print(f"Generated OpenAPI spec at {output_path}")
    print(f"Total paths: {len(spec['paths'])}")
