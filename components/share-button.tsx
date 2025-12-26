"use client";

import { Share2 } from "lucide-react";

export function ShareButton({ title, description, url }: { title: string; description: string; url: string }) {
  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title,
        text: description,
        url,
      }).catch(() => {
        // Silently fail if user cancels share
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(url);
      alert("Link copied to clipboard!");
    }
  };

  return (
    <button
      onClick={handleShare}
      className="inline-flex items-center text-gray-600 hover:text-gray-900 transition"
    >
      <Share2 className="h-4 w-4 mr-2" />
      Share
    </button>
  );
}
