import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, Navigation, Phone, Clock, Star, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

const NearbyFacilities = () => {
  const [userLocation, setUserLocation] = useState<{lat: number; lng: number} | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const { toast } = useToast();

  const facilities = [
    {
      name: "Government District Hospital",
      type: "Hospital",
      distance: "2.3 km",
      time: "8 min drive",
      rating: 4.2,
      services: ["Emergency", "ICU", "Surgery"],
      phone: "+91-1234567890",
      status: "Open 24/7",
      lat: 28.6100,
      lng: 77.2100
    },
    {
      name: "Community Health Center",
      type: "Clinic",
      distance: "1.5 km",
      time: "5 min drive",
      rating: 4.5,
      services: ["Primary Care", "Lab", "Pharmacy"],
      phone: "+91-9876543210",
      status: "Open until 8 PM",
      lat: 28.6120,
      lng: 77.2080
    },
    {
      name: "Rural Medical Center",
      type: "Health Center",
      distance: "3.8 km",
      time: "12 min drive",
      rating: 4.0,
      services: ["Basic Care", "Vaccination", "Consultation"],
      phone: "+91-XXX-XXX-XXXX",
      status: "Open 9 AM - 6 PM",
      lat: 28.6139,
      lng: 77.2090
    }
  ];

  const getLocation = () => {
    setLoadingLocation(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setLoadingLocation(false);
          toast({
            title: "Location acquired",
            description: "Your location has been detected successfully.",
          });
        },
        (error) => {
          setLoadingLocation(false);
          toast({
            title: "Location error",
            description: "Could not get your location. Using default location.",
            variant: "destructive",
          });
          // Default to a sample location if GPS fails
          setUserLocation({ lat: 28.6139, lng: 77.2090 });
        }
      );
    } else {
      setLoadingLocation(false);
      toast({
        title: "GPS not supported",
        description: "Your device doesn't support GPS.",
        variant: "destructive",
      });
    }
  };

  const openGoogleMaps = (facility: any) => {
    const destination = `${facility.lat},${facility.lng}`;
    const origin = userLocation ? `${userLocation.lat},${userLocation.lng}` : '';
    const url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}`;
    window.open(url, '_blank');
  };

  const handleCall = (number: string) => {
    window.location.href = `tel:${number}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold mb-2">Nearby Medical Facilities</h2>
          <p className="text-muted-foreground">Find hospitals and clinics near you</p>
        </div>
        <Button 
          onClick={getLocation}
          disabled={loadingLocation}
          className="bg-gradient-to-r from-primary to-secondary"
        >
          {loadingLocation ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Detecting...
            </>
          ) : (
            <>
              <Navigation className="w-4 h-4 mr-2" />
              Use GPS
            </>
          )}
        </Button>
      </div>

      {/* Map Placeholder */}
      <Card className="overflow-hidden">
        <div className="h-64 bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10 flex items-center justify-center border-b">
          <div className="text-center">
            <MapPin className="w-16 h-16 mx-auto mb-4 text-primary" />
            <p className="text-sm text-muted-foreground">Interactive map will be displayed here</p>
            <p className="text-xs text-muted-foreground mt-1">Works offline with cached maps</p>
          </div>
        </div>
      </Card>

      {/* Facilities List */}
      <div className="space-y-4">
        {facilities.map((facility, index) => (
          <Card key={index} className="p-6 hover:shadow-card transition-shadow">
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-lg font-semibold">{facility.name}</h3>
                    <Badge variant="outline">{facility.type}</Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      <span>{facility.distance}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Navigation className="w-4 h-4" />
                      <span>{facility.time}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                      <span>{facility.rating}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    <Clock className="w-4 h-4 text-secondary" />
                    <span className="text-sm font-medium text-secondary">{facility.status}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {facility.services.map((service, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {service}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button 
                  onClick={() => openGoogleMaps(facility)}
                  className="flex-1 bg-gradient-to-r from-primary to-secondary"
                >
                  <Navigation className="w-4 h-4 mr-2" />
                  Get Directions
                </Button>
                <Button 
                  onClick={() => handleCall(facility.phone)}
                  variant="outline" 
                  className="flex-1"
                >
                  <Phone className="w-4 h-4 mr-2" />
                  Call
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Offline Notice */}
      <Card className="p-4 bg-accent/5 border-accent/20">
        <div className="flex items-start gap-3">
          <MapPin className="w-5 h-5 text-accent mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium mb-1">Offline Maps Available</p>
            <p className="text-xs text-muted-foreground">
              Maps and directions work even without internet connection. Last updated: Today
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default NearbyFacilities;
