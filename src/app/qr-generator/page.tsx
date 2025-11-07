"use client";

import { useState, useRef, useEffect } from "react";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QRCodeCanvas } from "qrcode.react";
import Swal from "sweetalert2";

export default function QRGeneratorPage() {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [logo, setLogo] = useState<File | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const validateUrl = (url: string): boolean => {
    return url.startsWith("http://") || url.startsWith("https://");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate URL
    if (!validateUrl(url)) {
      await Swal.fire({
        icon: "error",
        title: "Invalid URL",
        text: "URL must start with http:// or https://",
        confirmButtonText: "OK"
      });
      return;
    }

    setIsGenerating(true);
    
    // Show loading popup
    Swal.fire({
      title: "Generating QR Code...",
      text: "Please wait while we create your QR code",
      allowOutsideClick: false,
      showConfirmButton: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    try {
      // Create form data
      const formData = new FormData();
      formData.append('text', url);
      formData.append('size', '300');
      formData.append('logoSize', '60');
      
      if (logo) {
        formData.append('logo', logo);
      }

      // Call API to generate QR code
      const response = await fetch('/api/qr-generate', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to generate QR code');
      }

      // Get the image blob and create object URL
      const blob = await response.blob();
      const qrUrl = URL.createObjectURL(blob);
      setQrCodeUrl(qrUrl);

      // Auto-download the QR code
      const downloadLink = document.createElement("a");
      downloadLink.href = qrUrl;
      downloadLink.download = `${title || "qr-code"}.png`;
      downloadLink.click();

      Swal.close();
      
      // Show success popup
      await Swal.fire({
        icon: "success",
        title: "QR Code Ready!",
        text: "Your QR code has been generated and downloaded",
        confirmButtonText: "Great!"
      });

    } catch (error) {
      console.error('Error generating QR code:', error);
      Swal.close();
      
      await Swal.fire({
        icon: "error",
        title: "Generation Failed",
        text: "Failed to generate QR code. Please try again.",
        confirmButtonText: "OK"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        Swal.fire({
          icon: "error",
          title: "Invalid File",
          text: "Please select an image file",
          confirmButtonText: "OK"
        });
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        Swal.fire({
          icon: "error",
          title: "File Too Large",
          text: "Please select an image smaller than 5MB",
          confirmButtonText: "OK"
        });
        return;
      }
      
      setLogo(file);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center pb-4">
          <h1 className="text-3xl font-bold text-primary">QR Code Generator</h1>
          <p className="text-muted-foreground mt-2">
            Generate QR codes for your links and downloads
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="title" className="block text-sm font-medium">
                Title *
              </label>
              <Input
                id="title"
                type="text"
                placeholder="Enter a descriptive title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="transition-all duration-200 focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="url" className="block text-sm font-medium">
                URL *
              </label>
              <Input
                id="url"
                type="url"
                placeholder="https://example.com/file.pdf"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                required
                className="transition-all duration-200 focus:ring-2 focus:ring-primary"
              />
              <p className="text-xs text-muted-foreground">
                Must start with http:// or https://
              </p>
            </div>
            <div className="space-y-2">
              <label htmlFor="logo" className="block text-sm font-medium">
                Logo (Optional)
              </label>
              <Input
                id="logo"
                type="file"
                accept="image/*"
                onChange={handleLogoChange}
                className="transition-all duration-200 focus:ring-2 focus:ring-primary file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-sm file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
              />
              {logo && (
                <p className="text-xs text-green-600">
                  ✓ {logo.name} selected
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                Add a logo to the center of your QR code (max 5MB)
              </p>
            </div>
          </form>
        </CardContent>
        <CardFooter className="pt-4">
          <Button 
            onClick={handleSubmit}
            disabled={isGenerating || !title.trim() || !url.trim()}
            className="w-full h-11 text-base font-medium transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
          >
            {isGenerating ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                Generating...
              </div>
            ) : (
              "Generate QR Code"
            )}
          </Button>
        </CardFooter>
      </Card>
      
      {/* QR Code Preview */}
      {qrCodeUrl && (
        <Card className="w-full max-w-md shadow-lg mt-4">
          <CardHeader className="text-center pb-4">
            <h2 className="text-xl font-semibold">Generated QR Code</h2>
          </CardHeader>
          <CardContent className="flex justify-center">
            <img 
              src={qrCodeUrl} 
              alt="Generated QR Code" 
              className="max-w-full h-auto border rounded"
              style={{ maxWidth: '300px' }}
            />
          </CardContent>
        </Card>
      )}
      
      {/* Hidden QR Code Canvas for generation */}
      <div className="hidden">
        <QRCodeCanvas
          ref={canvasRef}
          value={url || "https://example.com"}
          size={300}
          includeMargin={true}
        />
      </div>
    </div>
  );
}