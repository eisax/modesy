#!/bin/bash

# Fix import paths in all moved generator files

# Find all TypeScript files in the infrastructure/adapters directory
find src/generators/infrastructure/adapters -name "*.ts" -type f | while read file; do
    echo "Fixing imports in: $file"
    
    # Fix parser import
    sed -i '' 's|from "../parser"|from "../../../../parser"|g' "$file"
    sed -i '' 's|from "../../parser"|from "../../../../parser"|g' "$file"
    sed -i '' 's|from "../../../parser"|from "../../../../parser"|g' "$file"
    
    # Fix utils import
    sed -i '' 's|from "./utils"|from "../../../domain/value-objects/StringUtils"|g' "$file"
    sed -i '' 's|from "../utils"|from "../../../domain/value-objects/StringUtils"|g' "$file"
    sed -i '' 's|from "../../utils"|from "../../../domain/value-objects/StringUtils"|g' "$file"
    
    # Fix metadata imports
    sed -i '' 's|from "../metadata"|from "../../../../metadata"|g' "$file"
    sed -i '' 's|from "../../metadata"|from "../../../../metadata"|g' "$file"
    
    echo "Fixed: $file"
done

echo "All imports fixed!"
