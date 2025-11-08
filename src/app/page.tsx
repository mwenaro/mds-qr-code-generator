"use client"

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardFooter, CardTitle, CardDescription } from "@/components/ui/card";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-muted/60 via-transparent to-transparent p-8 flex items-center justify-center">
      <div className="w-full max-w-5xl">
        <header className="mb-12 flex flex-col items-center text-center gap-4">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">mds QR Code Generator</h1>
          <p className="text-muted-foreground max-w-2xl">
            Beautiful, configurable QR codes you can brand with a logo. Generate PNGs server-side, download instantly, and keep your links safe and scannable.
          </p>
          <div className="mt-6 flex gap-3">
            <Link href="/qr-generator">
              <Button className="shadow-lg" size="lg">Generate a QR Code</Button>
            </Link>
            <a href="#features">
              <Button variant="outline" size="lg">See features</Button>
            </a>
          </div>
        </header>

        <main className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <section className="md:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Design-forward QR codes</CardTitle>
                <CardDescription>Customize color, add a centered logo, and choose sizes — all while keeping your QR scannable.</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 list-none">
                  <li className="p-3 rounded-md bg-muted/40">Logo embedding with smart background</li>
                  <li className="p-3 rounded-md bg-muted/40">High error-correction (H) when using logos</li>
                  <li className="p-3 rounded-md bg-muted/40">Server-side PNG generation for reliable output</li>
                  <li className="p-3 rounded-md bg-muted/40">Auto-download and preview in UI</li>
                </ul>
              </CardContent>
              <CardFooter>
                <div className="flex gap-2 w-full">
                  <Link href="/qr-generator"><Button className="w-full">Start generating</Button></Link>
                  <a href="/README.md" className="w-full"><Button variant="outline" className="w-full">Read README</Button></a>
                </div>
              </CardFooter>
            </Card>
          </section>

          <aside>
            <Card>
              <CardHeader>
                <CardTitle id="features">Quick demo</CardTitle>
                <CardDescription>Example output (server-generated PNG is available after creating one)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="w-full h-64 bg-white/80 rounded-md flex items-center justify-center border">
                  <div className="text-center text-sm text-muted-foreground">Generate a QR to see a live preview here</div>
                </div>
              </CardContent>
            </Card>
          </aside>
        </main>

        <footer className="mt-12 text-center text-sm text-muted-foreground">
          Built with ❤️ — open source. Want color options or SVG export? Submit a PR or feature request.
        </footer>
      </div>
    </div>
  );
}
