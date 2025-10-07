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
  const [isGenerating, setIsGenerating] = useState(false);
  const [shouldDownload, setShouldDownload] = useState(false);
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

    // Simulate generation delay
    setTimeout(() => {
      Swal.close();
      setIsGenerating(false);
      setShouldDownload(true);
    }, 1500);
  };

  // Auto-download effect
  useEffect(() => {
    if (shouldDownload && canvasRef.current) {
      const canvas = canvasRef.current;
      const dataUrl = canvas.toDataURL("image/png");
      
      // Create download link
      const downloadLink = document.createElement("a");
      downloadLink.href = dataUrl;
      downloadLink.download = `${title || "qr-code"}.png`;
      downloadLink.click();
      
      // Show success popup
      Swal.fire({
        icon: "success",
        title: "QR Code Ready!",
        text: "Your QR code has been generated and downloaded",
        confirmButtonText: "Great!"
      });
      
      setShouldDownload(false);
    }
  }, [shouldDownload, title]);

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