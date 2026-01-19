
'use client';

import { useState, useEffect } from 'react';
import { useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { AuthGate } from '@/components/auth-gate';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, User as UserIcon, MapPin, Wheat } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';

type UserProfileData = {
  name?: string;
  mobileNumber?: string;
  stateName?: string;
  districtName?: string;
  villageName?: string;
  pincode?: string;
  farmSize?: string;
  soilNature?: string;
  seeds?: string;
};

export default function ProfilePage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [profileData, setProfileData] = useState<UserProfileData>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  useEffect(() => {
    if (userDocRef) {
      const fetchUserData = async () => {
        setLoading(true);
        try {
          const docSnap = await getDoc(userDocRef);
          if (docSnap.exists()) {
            setProfileData(docSnap.data() as UserProfileData);
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
          toast({
            variant: "destructive",
            title: "Error",
            description: "Could not fetch user profile.",
          });
        } finally {
          setLoading(false);
        }
      };
      fetchUserData();
    } else if (!isUserLoading) {
      setLoading(false);
    }
  }, [userDocRef, toast, isUserLoading]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setProfileData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!userDocRef || !user) return;
    setSaving(true);
    
    const dataToSave = {
      ...profileData,
      id: user.uid,
      mobileNumber: user.email?.split('@')[0] || profileData.mobileNumber,
    };

    try {
        setDocumentNonBlocking(userDocRef, dataToSave, { merge: true });

        toast({
            title: "Profile Saved",
            description: "Your information has been updated.",
        });
    } catch (error) {
        console.error("Error saving profile:", error);
        toast({
            variant: "destructive",
            title: "Save Failed",
            description: "Could not save your profile.",
        });
    } finally {
        setSaving(false);
    }
  };

  return (
    <AuthGate>
      <DashboardLayout>
        <div className="p-4 md:p-6 lg:p-8">
          <Card className="max-w-4xl mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserIcon className="text-primary" />
                User Profile
              </CardTitle>
              <CardDescription>View and edit your personal and farm information.</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex justify-center items-center h-48">
                  <Loader2 className="animate-spin text-primary size-8" />
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Personal Information */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        <UserIcon className="size-5 text-primary" /> Personal Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input id="name" name="name" value={profileData.name || ''} onChange={handleInputChange} placeholder="Your full name" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="mobileNumber">Mobile Number</Label>
                            <Input id="mobileNumber" value={user?.email?.split('@')[0] || ''} disabled />
                        </div>
                    </div>
                  </div>

                  {/* Location Details */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        <MapPin className="size-5 text-primary" /> Location Details
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="stateName">State</Label>
                            <Input id="stateName" name="stateName" value={profileData.stateName || ''} onChange={handleInputChange} placeholder="e.g., Maharashtra" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="districtName">District</Label>
                            <Input id="districtName" name="districtName" value={profileData.districtName || ''} onChange={handleInputChange} placeholder="e.g., Nagpur" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="villageName">Village</Label>
                            <Input id="villageName" name="villageName" value={profileData.villageName || ''} onChange={handleInputChange} placeholder="e.g., Kalmeshwar" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="pincode">Pincode</Label>
                            <Input id="pincode" name="pincode" value={profileData.pincode || ''} onChange={handleInputChange} placeholder="e.g., 441501" />
                        </div>
                    </div>
                  </div>

                  {/* Farm Details */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        <Wheat className="size-5 text-primary" /> Farm Details
                    </h3>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="farmSize">Size of Farm (in acres)</Label>
                            <Input id="farmSize" name="farmSize" value={profileData.farmSize || ''} onChange={handleInputChange} placeholder="e.g., 5" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="soilNature">Nature of Soil</Label>
                            <Textarea id="soilNature" name="soilNature" value={profileData.soilNature || ''} onChange={handleInputChange} placeholder="e.g., Black cotton soil, rich in clay" />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <Label htmlFor="seeds">Seeds in Field</Label>
                            <Textarea id="seeds" name="seeds" value={profileData.seeds || ''} onChange={handleInputChange} placeholder="e.g., Cotton (Bt), Soybean" />
                        </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
            <CardFooter>
              <Button onClick={handleSave} disabled={saving || loading}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
            </CardFooter>
          </Card>
        </div>
      </DashboardLayout>
    </AuthGate>
  );
}
