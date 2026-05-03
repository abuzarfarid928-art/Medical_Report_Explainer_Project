import { ShieldAlert } from "lucide-react";

export function Footer() {
  return (
    <footer className="w-full border-t bg-muted/40 py-8 mt-auto">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center justify-center space-y-4 text-center">
          <div className="flex items-center gap-2 text-muted-foreground">
            <ShieldAlert className="h-5 w-5 text-yellow-600" />
            <p className="text-sm font-medium text-foreground">Medical Disclaimer</p>
          </div>
          <p className="text-xs text-muted-foreground max-w-2xl">
            ClearLabs is an AI-powered tool designed to help you understand your medical reports. 
            It is <strong>not</strong> a substitute for professional medical advice, diagnosis, or treatment. 
            Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.
          </p>
          <div className="pt-4 text-xs text-muted-foreground/60 flex gap-4">
            <span>&copy; {new Date().getFullYear()} ClearLabs. All rights reserved.</span>
            <span>Privacy Policy: Your data is not stored.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
