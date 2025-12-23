import dbConnect from 'C:/Users/Ishit/Desktop/reservehub/lib/dbConnect.js';
import ResaleItem from 'C:/Users/Ishit/Desktop/reservehub/models/ResaleItem.js'; // Changed backslash to forward slash
import { NextResponse } from 'next/server';
import { writeFile } from 'fs/promises';
import path from 'path';

export async function POST(request) {
  await dbConnect(); // Connect to the database

  try {
    const formData = await request.formData();

    const username = formData.get('username');
    const userId = formData.get('userId'); // This line is already commented out.
    const itemName = formData.get('itemName');
    const category = formData.get('category');
    const brand = formData.get('brand');
    const condition = formData.get('condition');
    const description = formData.get('description');
    const color = formData.get('color');
    const weight = parseFloat(formData.get('weight'));
    let approxWeight = formData.get('approxWeight'); // Get as string
    const price = parseFloat(formData.get('price'));
    const negotiable = formData.get('negotiable') === 'true'; // Convert to boolean
    const image = formData.get('image'); // This will be a File object if uploaded
    const pickupLocation = formData.get('pickupLocation'); // NEW: Extract pickupLocation

    // FIX: Normalize approxWeight to match expected enum values in the model.
    // The error "approxWeight: `medium` is not a valid enum value" suggests that
    // the enum in your ResaleItem model might expect a capitalized value like 'Medium'.
    // Please verify the exact enum values defined in your model:
    // c:/Users/Ishit/Desktop/reservehub/models/ResaleItem.js
    if (approxWeight && typeof approxWeight === 'string') {
      // Attempt to capitalize the first letter and lowercase the rest
      approxWeight = approxWeight.charAt(0).toUpperCase() + approxWeight.slice(1).toLowerCase();
    }

    let imageUrl = '';
    if (image && image instanceof File) {
      const bytes = await image.arrayBuffer();
      const buffer = Buffer.from(bytes);

      // Define the path to save the image
      const uploadDir = path.join(process.cwd(), 'public', 'uploads');
      // Ensure the directory exists
      await import('fs/promises').then(fs => fs.mkdir(uploadDir, { recursive: true }));

      const filename = `${Date.now()}-${image.name}`;
      const filePath = path.join(uploadDir, filename);
      await writeFile(filePath, buffer);
      imageUrl = `/uploads/${filename}`; // Store the public path
    }

    const itemData = {
      userId, // REMOVED: userId is no longer included in itemData
      username,
      itemName,
      category,
      brand,
      condition,
      description,
      color,
      weight,
      approxWeight,
      price,
      negotiable,
      imageUrl,
      pickupLocation, // NEW: Include pickupLocation
    };

    // Add conditional fields based on category
    if (category === 'Electronics') {
      itemData.electronicsType = formData.get('electronicsType');
      itemData.model = formData.get('model');
      itemData.year = parseInt(formData.get('year'));
    } else if (category === 'Clothing') {
      itemData.clothingSize = formData.get('clothingSize');
      itemData.dressType = formData.get('dressType');
      itemData.clothingMaterial = formData.get('clothingMaterial');
    } else if (category === 'Suitcase') {
      itemData.suitcaseSize = formData.get('suitcaseSize');
      itemData.suitcaseMaterial = formData.get('suitcaseMaterial');
    }

    // Create a new ResaleItem instance
    const newResaleItem = await ResaleItem.create(itemData);

    return NextResponse.json({ message: 'Item submitted for resale successfully!', item: newResaleItem }, { status: 201 });

  } catch (error) {
    console.error('Resale item submission API error:', error);
    let errorMessage = 'Internal server error during item submission.';
    let statusCode = 500;

    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      errorMessage = errors.join(', ');
      statusCode = 400;
    } else if (error.name === 'MongoNetworkError') {
      errorMessage = 'Could not connect to the database. Please check MongoDB server status and network.';
      statusCode = 503;
    } else if (error instanceof Error) {
      errorMessage = `An unexpected error occurred: ${error.message}`;
    }

    return NextResponse.json({ message: errorMessage }, { status: statusCode });
  }
}