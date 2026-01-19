"use client";

import React, { useState, useTransition, useRef, useEffect, forwardRef, useImperativeHandle } from "react";
import Image from "next/image";
import type { Message } from "genkit";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bot, Paperclip, Send, User, X, Loader2, Mic, MicOff, Volume2 } from "lucide-react";
import { getChatAssistantResponse, getTextToSpeech } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { z } from "zod";

interface ChatMessage {
  role: 'user' | 'model';
  content: string | { text: string; imageUrl: string };
  audioUrl?: string;
}

export interface ChatAssistantCardHandle {
  activateVoiceCommand: () => void;
}

interface ChatAssistantCardProps {
  className?: string;
}

const ChatAssistantCard = forwardRef<ChatAssistantCardHandle, ChatAssistantCardProps>(({ className }, ref) => {
  const [isPending, startTransition] = useTransition();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageDataUri, setImageDataUri] = useState<string | undefined>(undefined);
  const [isListening, setIsListening] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const recognitionRef = useRef<any>(null);
  const { toast } = useToast();

  useEffect(() => {
    // @ts-ignore
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.lang = 'en-IN';
      recognitionRef.current.interimResults = false;

      recognitionRef.current.onstart = () => {
        setIsListening(true);
        toast({ title: "Listening...", description: "Speak your command." });
      };

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        // Automatically submit after transcription
        handleSubmit(new Event('submit'), transcript);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        if (event.error !== 'no-speech' && event.error !== 'aborted') {
          toast({ variant: "destructive", title: "Voice Error", description: `Could not recognize speech: ${event.error}` });
        }
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, [toast]);


  const activateVoiceCommand = () => {
    if (!recognitionRef.current) {
      toast({ title: "Voice recognition not available", description: "Your browser does not support speech recognition." });
      return;
    }
  
    // Always stop any previous recognition instance before starting a new one.
    // This prevents the "recognition has already started" error.
    try {
      recognitionRef.current.stop();
    } catch (e) {
      // It's normal for stop() to throw an error if recognition isn't active.
      // We can safely ignore it.
    }
    
    recognitionRef.current.start();
  };
  
  useImperativeHandle(ref, () => ({
    activateVoiceCommand
  }));

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setImageDataUri(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearAttachment = () => {
    setImagePreview(null);
    setImageDataUri(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const playAudio = (audioUrl: string) => {
    if (audioRef.current) {
        audioRef.current.src = audioUrl;
        audioRef.current.play().catch(e => console.error("Audio playback failed", e));
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement> | Event, voiceInput?: string) => {
    event.preventDefault();
    const currentInput = voiceInput || input;
    if (!currentInput.trim() && !imageDataUri) return;

    const userMessageContent = imagePreview ? { text: currentInput, imageUrl: imagePreview } : currentInput;
    const userMessage: ChatMessage = { role: 'user', content: userMessageContent };
    
    setMessages(prev => [...prev, userMessage]);
    
    const history: Message[] = messages.map(msg => ({
        role: msg.role,
        content: [{ text: typeof msg.content === 'string' ? msg.content : msg.content.text }]
    }));

    startTransition(async () => {
      const chatAssistantSchema = z.object({
          history: z.array(z.any()),
          message: z.string(),
          photoDataUri: z.string().optional(),
      });
      const validatedData = chatAssistantSchema.safeParse({
        history,
        message: currentInput,
        photoDataUri: imageDataUri,
      });

      if (!validatedData.success) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Invalid input to chat assistant.",
        });
        setMessages(prev => prev.slice(0, -1));
        return;
      }

      const response = await getChatAssistantResponse(validatedData.data);

      if (response.error) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Could not get a response from the assistant.",
        });
        setMessages(prev => prev.slice(0, -1));
      } else {
        const modelMessageText = response.response;
        
        // Fetch TTS audio
        const ttsResponse = await getTextToSpeech({ text: modelMessageText });
        const audioUrl = ttsResponse.error ? undefined : ttsResponse.audioDataUri;
        
        const modelMessage: ChatMessage = { role: 'model', content: modelMessageText, audioUrl };
        setMessages(prev => [...prev, modelMessage]);

        if (audioUrl) {
            playAudio(audioUrl);
        }
      }
    });

    setInput("");
    clearAttachment();
  };
  
  return (
    <Card className={cn("flex flex-col h-[70vh]", className)}>
       <audio ref={audioRef} className="hidden" />
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot className="text-primary" />
          AI Chat Assistant
          <Button variant="ghost" size="icon" onClick={activateVoiceCommand} disabled={isListening}>
            {isListening ? <MicOff className="size-5 text-destructive" /> : <Mic className="size-5 text-primary" />}
            <span className="sr-only">Use Voice</span>
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-grow flex flex-col gap-4 overflow-hidden">
        <ScrollArea className="flex-grow h-0 pr-4">
          <div className="space-y-4">
            {messages.map((msg, index) => (
              <div key={index} className={cn("flex items-start gap-3", msg.role === 'user' ? 'justify-end' : '')}>
                {msg.role === 'model' && (
                  <Avatar className="size-8 border">
                    <AvatarFallback><Bot className="size-4" /></AvatarFallback>
                  </Avatar>
                )}
                <div className={cn("p-3 rounded-lg max-w-[80%]", msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                  {typeof msg.content === 'string' ? (
                     <div className="flex items-center gap-2">
                        <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                        {msg.audioUrl && (
                            <Button variant="ghost" size="icon" className="size-6" onClick={() => playAudio(msg.audioUrl!)}>
                                <Volume2 className="size-4" />
                            </Button>
                        )}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {msg.content.imageUrl && <Image src={msg.content.imageUrl} alt="User upload" width={200} height={150} className="rounded-md" />}
                      <p className="text-sm whitespace-pre-wrap">{msg.content.text}</p>
                    </div>
                  )}
                </div>
                {msg.role === 'user' && (
                   <Avatar className="size-8 border">
                    <AvatarFallback><User className="size-4" /></AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
            {isPending && (
                <div className="flex items-start gap-3">
                    <Avatar className="size-8 border">
                        <AvatarFallback><Bot className="size-4" /></AvatarFallback>
                    </Avatar>
                    <div className="p-3 rounded-lg bg-muted flex items-center gap-2">
                        <Loader2 className="size-4 animate-spin" />
                        <span className="text-sm text-muted-foreground">Thinking...</span>
                    </div>
                </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
      <CardFooter className="pt-4 border-t">
        <form onSubmit={handleSubmit} className="flex items-center gap-2 w-full">
          <Input id="chat-file-input" type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileChange} />
          <Button type="button" variant="ghost" size="icon" onClick={() => fileInputRef.current?.click()}>
            <Paperclip className="size-5" />
            <span className="sr-only">Attach image</span>
          </Button>
          <div className="relative flex-grow">
            <Input 
              placeholder="Ask about your crops..." 
              value={input} 
              onChange={e => setInput(e.target.value)}
              className="pr-10"
            />
            {imagePreview && (
              <div className="absolute bottom-12 right-2 p-1 bg-background border rounded-md shadow-sm">
                <Image src={imagePreview} alt="Preview" width={40} height={40} className="rounded" />
                <Button type="button" variant="ghost" size="icon" className="absolute -top-3 -right-3 size-6 rounded-full bg-destructive text-destructive-foreground" onClick={clearAttachment}>
                  <X className="size-4" />
                </Button>
              </div>
            )}
          </div>
          <Button type="submit" size="icon" disabled={isPending || (!input.trim() && !imageDataUri)}>
            <Send className="size-5" />
            <span className="sr-only">Send</span>
          </Button>
        </form>
      </CardFooter>
    </Card>
  );
});
ChatAssistantCard.displayName = 'ChatAssistantCard';
export { ChatAssistantCard };

    