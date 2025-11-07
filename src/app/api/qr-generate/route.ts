import { NextRequest, NextResponse } from 'next/server';
import QRCode from 'qrcode';
import { createCanvas, loadImage } from 'canvas';
import sharp from 'sharp';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const text = formData.get('text') as string;
    const logoFile = formData.get('logo') as File | null; 
    const size = parseInt(formData.get('size') as string) || 300;
    const logoSize = parseInt(formData.get('logoSize') as string) || 60;

    if (!text) {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      );
    }

    // Create canvas for QR code
    const canvas = createCanvas(size, size);
    const ctx = canvas.getContext('2d');

    // Generate QR code with higher error correction if logo is provided
    const errorCorrectionLevel = logoFile ? 'H' : 'M';
    
    await QRCode.toCanvas(canvas, text, {
      errorCorrectionLevel,
      width: size,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });

    // Add logo if provided
    if (logoFile) {
      try {
        // Convert uploaded file to buffer
        const logoBuffer = Buffer.from(await logoFile.arrayBuffer());
        
        // Process logo with sharp to ensure it's in a compatible format
        const processedLogo = await sharp(logoBuffer)
          .resize(logoSize, logoSize, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
          .png()
          .toBuffer();

        // Load processed logo image
        const logo = await loadImage(processedLogo);
        
        const logoX = (size - logoSize) / 2;
        const logoY = (size - logoSize) / 2;
        
        // Add white background circle for logo
        const radius = logoSize / 2 + 5;
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(logoX + logoSize / 2, logoY + logoSize / 2, radius, 0, 2 * Math.PI);
        ctx.fill();
        
        // Draw logo
        ctx.drawImage(logo, logoX, logoY, logoSize, logoSize);
      } catch (logoError) {
        console.warn('Could not process logo:', logoError);
        // Continue without logo if there's an error
      }
    }

    // Convert canvas to buffer
    const buffer = canvas.toBuffer('image/png');

    return new NextResponse(buffer as any, {
      headers: {
        'Content-Type': 'image/png',
        'Content-Length': buffer.length.toString(),
      },
    });

  } catch (error) {
    console.error('QR generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate QR code' },
      { status: 500 }
    );
  }
}