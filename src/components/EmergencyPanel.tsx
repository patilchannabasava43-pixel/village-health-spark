import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Phone, Ambulance, Video, MapPin, AlertTriangle, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const EmergencyPanel = () => {
  const emergencyContacts = [
    { name: "Emergency Ambulance", number: "108", type: "ambulance", urgent: true },
    { name: "Local Hospital", number: "+91-1234567890", type: "hospital", urgent: false },
    { name: "Doctor on Call", number: "+91-9876543210", type: "doctor", urgent: false },
    { name: "Health Helpline", number: "104", type: "helpline", urgent: false }
  ];

  const handleCall = (number: string) => {
    window.location.href = `tel:${number}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2 text-destructive flex items-center gap-2">
          <AlertTriangle className="w-8 h-8" />
          Emergency Services
        </h2>
        <p className="text-muted-foreground">Quick access to emergency medical help</p>
      </div>

      {/* Emergency Alert */}
      <Card className="p-6 bg-destructive/5 border-destructive/20">
        <div className="flex items-start gap-4">
          <AlertTriangle className="w-8 h-8 text-destructive" />
          <div className="flex-1">
            <h3 className="text-lg font-semibold mb-2">In Case of Emergency</h3>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li>• Call emergency services immediately for life-threatening situations</li>
              <li>• Stay calm and provide clear information about the emergency</li>
              <li>• Share your exact location using the map below</li>
              <li>• Follow the operator's instructions carefully</li>
            </ul>
          </div>
        </div>
      </Card>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-4">
        <Button 
          size="lg" 
          onClick={() => handleCall('108')}
          className="h-24 text-lg bg-destructive hover:bg-destructive/90"
        >
          <Ambulance className="w-8 h-8 mr-3" />
          Call Ambulance (108)
        </Button>
        <Button 
          size="lg" 
          onClick={() => handleCall('+919876543210')}
          className="h-24 text-lg bg-gradient-to-r from-primary to-secondary"
        >
          <Video className="w-8 h-8 mr-3" />
          Call Doctor Now
        </Button>
      </div>

      {/* Emergency Contacts */}
      <div>
        <h3 className="text-xl font-semibold mb-4">Emergency Contacts</h3>
        <div className="grid gap-4">
          {emergencyContacts.map((contact, index) => (
            <Card key={index} className="p-4 hover:shadow-card transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl ${
                    contact.type === "ambulance" 
                      ? "bg-destructive/10 text-destructive" 
                      : "bg-primary/10 text-primary"
                  }`}>
                    {contact.type === "ambulance" ? (
                      <Ambulance className="w-6 h-6" />
                    ) : (
                      <Phone className="w-6 h-6" />
                    )}
                  </div>
                  <div>
                    <h4 className="font-semibold">{contact.name}</h4>
                    <p className="text-lg font-mono text-muted-foreground">{contact.number}</p>
                  </div>
                </div>
                <Button 
                  onClick={() => handleCall(contact.number)}
                  variant={contact.urgent ? "destructive" : "default"}
                >
                  <Phone className="w-4 h-4 mr-2" />
                  Call Now
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Current Status */}
      <Card className="p-6 bg-secondary/5 border-secondary/20">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-xl bg-gradient-to-br from-secondary to-green-500 text-white">
            <MapPin className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold mb-2">Your Current Location</h3>
            <p className="text-sm text-muted-foreground mb-3">
              Detected location for emergency response
            </p>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">GPS Active</Badge>
              <Badge variant="outline">Offline Mode Ready</Badge>
            </div>
          </div>
        </div>
      </Card>

      {/* Recent Emergency Activity */}
      <div>
        <h3 className="text-xl font-semibold mb-4">Recent Activity</h3>
        <Card className="p-4">
          <div className="flex items-center justify-center py-8 text-muted-foreground">
            <div className="text-center">
              <Clock className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No recent emergency calls</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default EmergencyPanel;
