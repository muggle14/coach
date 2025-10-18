import { Card } from "@/components/ui/card";
import { BookOpen } from "lucide-react";

const Winbook = () => {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <BookOpen className="h-8 w-8 text-primary" />
          <h1 className="text-4xl font-bold">Winbook</h1>
        </div>
        <Card className="p-6">
          <p className="text-muted-foreground">
            Your personal playbook of wins and successful communications.
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            This is a placeholder for your Winbook page.
          </p>
        </Card>
      </div>
    </div>
  );
};

export default Winbook;
