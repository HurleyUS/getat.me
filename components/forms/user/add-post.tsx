"use client";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useUser } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import dynamic from "next/dynamic";
import { api } from "@/convex/_generated/api";

const TiptapEditor = dynamic(
  () => import("@/components/editor/tiptap-editor").then((m) => m.TiptapEditor),
  { ssr: false },
);

export default function AddPostForm() {
  const { user } = useUser();
  const { toast } = useToast();
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createPost = useMutation(api.posts.createPost);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id || !content.trim()) {
      toast({
        title: "Missing content",
        description: "Please enter some content for your post.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await createPost({
        userId: user.id,
        content: content.trim(),
      });
      setContent("");
      toast({
        title: "Post created!",
        description: "Your post has been published.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create post",
        variant: "destructive",
      });
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Check if content has actual text (not just HTML tags)
  const hasContent = content.replace(/<[^>]*>/g, "").trim().length > 0;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <TiptapEditor
          content={content}
          onChange={setContent}
          placeholder="What's on your mind?"
          editable={true}
        />
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting || !hasContent}>
          {isSubmitting ? "Publishing..." : "Publish Post"}
        </Button>
      </div>
    </form>
  );
}
