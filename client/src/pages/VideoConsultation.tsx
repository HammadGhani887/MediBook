import { useParams, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  Phone,
  MessageSquare,
  Settings,
  Monitor,
  ArrowLeft,
} from "lucide-react";
import { useState } from "react";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";

function VideoConsultationContent() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col">
      <div className="flex items-center justify-between border-b px-4 py-3 sm:px-6">
        <Button
          variant="ghost"
          onClick={() => setLocation("/patient/dashboard")}
          data-testid="button-back"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>
        <div className="text-sm text-muted-foreground">
          Appointment #{id?.slice(0, 8)}
        </div>
      </div>

      <div className="flex-1 p-4 sm:p-6">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-6 lg:grid-cols-4">
            <div className="lg:col-span-3">
              <Card className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="relative aspect-video bg-muted">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <Avatar className="mx-auto h-24 w-24 mb-4">
                          <AvatarFallback className="bg-primary text-primary-foreground text-3xl">
                            DR
                          </AvatarFallback>
                        </Avatar>
                        <p className="text-lg font-medium">Dr. Sarah Wilson</p>
                        <p className="text-sm text-muted-foreground">
                          Cardiologist
                        </p>
                        <p className="mt-4 text-muted-foreground">
                          Waiting for doctor to join...
                        </p>
                      </div>
                    </div>

                    <div className="absolute bottom-4 right-4 h-32 w-48 overflow-hidden rounded-lg border bg-background shadow-lg">
                      <div className="flex h-full items-center justify-center bg-muted">
                        {isVideoOff ? (
                          <Avatar className="h-12 w-12">
                            <AvatarFallback className="bg-secondary text-secondary-foreground">
                              You
                            </AvatarFallback>
                          </Avatar>
                        ) : (
                          <span className="text-sm text-muted-foreground">
                            Your camera preview
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-3 border-t bg-card p-4">
                    <Button
                      variant={isMuted ? "destructive" : "outline"}
                      size="icon"
                      onClick={() => setIsMuted(!isMuted)}
                      data-testid="button-toggle-mic"
                    >
                      {isMuted ? (
                        <MicOff className="h-5 w-5" />
                      ) : (
                        <Mic className="h-5 w-5" />
                      )}
                    </Button>
                    <Button
                      variant={isVideoOff ? "destructive" : "outline"}
                      size="icon"
                      onClick={() => setIsVideoOff(!isVideoOff)}
                      data-testid="button-toggle-video"
                    >
                      {isVideoOff ? (
                        <VideoOff className="h-5 w-5" />
                      ) : (
                        <Video className="h-5 w-5" />
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      data-testid="button-share-screen"
                    >
                      <Monitor className="h-5 w-5" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      data-testid="button-settings"
                    >
                      <Settings className="h-5 w-5" />
                    </Button>
                    <Button
                      variant="destructive"
                      className="px-6"
                      data-testid="button-end-call"
                    >
                      <Phone className="mr-2 h-5 w-5 rotate-[135deg]" />
                      End Call
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-1">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <MessageSquare className="h-4 w-4" />
                    Chat
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col h-[calc(100%-4rem)]">
                  <div className="flex-1 space-y-4 overflow-y-auto">
                    <div className="flex gap-2">
                      <Avatar className="h-8 w-8 shrink-0">
                        <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                          DR
                        </AvatarFallback>
                      </Avatar>
                      <div className="rounded-lg bg-muted p-3 text-sm">
                        <p className="font-medium text-xs mb-1">Dr. Wilson</p>
                        <p>Hello! I'll be joining shortly.</p>
                      </div>
                    </div>
                    <div className="flex flex-row-reverse gap-2">
                      <Avatar className="h-8 w-8 shrink-0">
                        <AvatarFallback className="bg-secondary text-secondary-foreground text-xs">
                          You
                        </AvatarFallback>
                      </Avatar>
                      <div className="rounded-lg bg-primary p-3 text-sm text-primary-foreground">
                        <p>Thank you, doctor. I'm ready.</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <input
                      type="text"
                      placeholder="Type a message..."
                      className="flex-1 rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                      data-testid="input-chat"
                    />
                    <Button size="sm" data-testid="button-send">
                      Send
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <Card className="mt-6">
            <CardContent className="p-4">
              <div className="flex flex-col items-center justify-center gap-4 text-center sm:flex-row sm:text-left">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100 dark:bg-yellow-900/30">
                  <Video className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium">Video Consultation Placeholder</h3>
                  <p className="text-sm text-muted-foreground">
                    This is a placeholder for the video consultation feature.
                    Integration with a video calling service (like Twilio, Agora,
                    or WebRTC) would be implemented here.
                  </p>
                </div>
                <Button variant="outline" data-testid="button-test-connection">
                  Test Connection
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function VideoConsultation() {
  return (
    <ProtectedRoute>
      <VideoConsultationContent />
    </ProtectedRoute>
  );
}
