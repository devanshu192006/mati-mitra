
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { doc } from 'firebase/firestore';
import { useFirebase } from '@/firebase';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { MaatiMitraLogo } from '@/components/icons';
import { Loader2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

export default function LoginPage() {
  const { auth, firestore } = useFirebase();
  const router = useRouter();
  const { toast } = useToast();

  const [loginMobileNumber, setLoginMobileNumber] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  
  // Registration State
  const [registrationStage, setRegistrationStage] = useState(1);
  const [registrationData, setRegistrationData] = useState({
    mobileNumber: '',
    password: '',
    name: '',
    stateName: '',
    districtName: '',
    villageName: '',
    pincode: '',
    farmSize: '',
    soilNature: '',
    seeds: '',
  });

  const handleRegistrationChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setRegistrationData(prev => ({ ...prev, [name]: value }));
  };

  const getEmailFromMobile = (mobile: string) => `${mobile}@maatimitra.app`;

  const handleLogin = async () => {
    if (!auth) return;
    setLoading(true);
    try {
      const email = getEmailFromMobile(loginMobileNumber);
      await signInWithEmailAndPassword(auth, email, loginPassword);
      toast({ title: 'Login Successful!', description: 'Redirecting to dashboard...' });
      router.push('/');
    } catch (error: any) {
      console.error(error);
      let description = 'An unexpected error occurred during login.';
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        description = 'Invalid mobile number or password. Please try again.';
      }
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleNextStage = () => {
    // Add validation here for each stage before proceeding
    setRegistrationStage(prev => prev + 1);
  };
  
  const handlePreviousStage = () => {
    setRegistrationStage(prev => prev - 1);
  };

  const handleRegister = async () => {
    if (!auth || !firestore) return;
    setLoading(true);
    try {
      const email = getEmailFromMobile(registrationData.mobileNumber);
      const userCredential = await createUserWithEmailAndPassword(auth, email, registrationData.password);
      const user = userCredential.user;

      const { password, ...profileData } = registrationData;
      const userDocRef = doc(firestore, "users", user.uid);

      setDocumentNonBlocking(userDocRef, {
        id: user.uid,
        ...profileData
      }, { merge: true });

      toast({ title: 'Registration Successful!', description: 'Redirecting to dashboard...' });
      router.push('/');
    } catch (error: any) {
      console.error(error);
      let description = 'An error occurred during registration.';
      if (error.code === 'auth/email-already-in-use') {
        description = 'This mobile number is already registered. Please login instead.';
      } else if (error.code === 'auth/weak-password') {
        description = 'The password is too weak. Please use at least 6 characters.';
      }
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description,
      });
    } finally {
      setLoading(false);
    }
  };
  
  const progressValue = (registrationStage / 3) * 100;

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="flex justify-center items-center gap-2 mb-4">
            <MaatiMitraLogo className="size-8 text-primary" />
            <CardTitle className="text-3xl">MaatiMitra</CardTitle>
          </div>
          <CardDescription>
            Your AI partner in agriculture
          </CardDescription>
        </CardHeader>
        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Login</TabsTrigger>
            <TabsTrigger value="register">Register</TabsTrigger>
          </TabsList>
          <TabsContent value="login">
            <CardContent className="space-y-4 pt-6">
              <div className="space-y-2">
                <Label htmlFor="login-phone">Mobile Number</Label>
                <div className="flex items-center">
                  <span className="p-2 border border-r-0 rounded-l-md bg-muted">+91</span>
                  <Input
                    id="login-phone"
                    type="tel"
                    placeholder="9876543210"
                    value={loginMobileNumber}
                    onChange={(e) => setLoginMobileNumber(e.target.value)}
                    className="rounded-l-none"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="login-password">Password</Label>
                <Input
                  id="login-password"
                  type="password"
                  placeholder="********"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={handleLogin} disabled={loading || loginMobileNumber.length !== 10 || loginPassword.length < 6} className="w-full">
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Login
              </Button>
            </CardFooter>
          </TabsContent>
          <TabsContent value="register">
            <CardContent className="space-y-4 pt-6">
              <Progress value={progressValue} className="w-full transition-all duration-300" />
              {registrationStage === 1 && (
                  <div>
                    <CardDescription className="text-center pt-2">Step 1: Create your account</CardDescription>
                     <div className="space-y-2 mt-4">
                      <Label htmlFor="register-name">Full Name</Label>
                      <Input
                        id="register-name"
                        name="name"
                        type="text"
                        placeholder="Your full name"
                        value={registrationData.name}
                        onChange={handleRegistrationChange}
                      />
                    </div>
                    <div className="space-y-2 mt-4">
                      <Label htmlFor="register-phone">Mobile Number</Label>
                       <div className="flex items-center">
                        <span className="p-2 border border-r-0 rounded-l-md bg-muted">+91</span>
                        <Input
                          id="register-phone"
                          name="mobileNumber"
                          type="tel"
                          placeholder="9876543210"
                          value={registrationData.mobileNumber}
                          onChange={handleRegistrationChange}
                          className="rounded-l-none"
                        />
                      </div>
                    </div>
                    <div className="space-y-2 mt-4">
                      <Label htmlFor="register-password">Password</Label>
                      <Input
                        id="register-password"
                        name="password"
                        type="password"
                        placeholder="Must be at least 6 characters"
                        value={registrationData.password}
                        onChange={handleRegistrationChange}
                      />
                    </div>
                  </div>
              )}
              {registrationStage === 2 && (
                <div>
                    <CardDescription className="text-center pt-2">Step 2: Location Details</CardDescription>
                    <div className="space-y-2 mt-4">
                      <Label htmlFor="stateName">State</Label>
                      <Input id="stateName" name="stateName" value={registrationData.stateName} onChange={handleRegistrationChange} placeholder="e.g., Maharashtra" />
                    </div>
                    <div className="space-y-2 mt-4">
                      <Label htmlFor="districtName">District</Label>
                      <Input id="districtName" name="districtName" value={registrationData.districtName} onChange={handleRegistrationChange} placeholder="e.g., Nagpur" />
                    </div>
                    <div className="space-y-2 mt-4">
                      <Label htmlFor="villageName">Village</Label>
                      <Input id="villageName" name="villageName" value={registrationData.villageName} onChange={handleRegistrationChange} placeholder="e.g., Kalmeshwar" />
                    </div>
                    <div className="space-y-2 mt-4">
                      <Label htmlFor="pincode">Pincode</Label>
                      <Input id="pincode" name="pincode" value={registrationData.pincode} onChange={handleRegistrationChange} placeholder="e.g., 441501" />
                    </div>
                </div>
              )}
              {registrationStage === 3 && (
                <div>
                    <CardTitle className="text-xl text-center pb-2">Farm Inquiry</CardTitle>
                     <CardDescription className="text-center">Step 3: Tell us about your farm</CardDescription>
                    <div className="space-y-2 mt-4">
                      <Label htmlFor="farmSize">Size of Farm (in acres)</Label>
                      <Input id="farmSize" name="farmSize" value={registrationData.farmSize} onChange={handleRegistrationChange} placeholder="e.g., 5" />
                    </div>
                    <div className="space-y-2 mt-4">
                      <Label htmlFor="soilNature">Nature of Soil</Label>
                      <Textarea id="soilNature" name="soilNature" value={registrationData.soilNature} onChange={handleRegistrationChange} placeholder="e.g., Black cotton soil, rich in clay" />
                    </div>
                    <div className="space-y-2 mt-4">
                      <Label htmlFor="seeds">Which seeds are in that field?</Label>
                      <Textarea id="seeds" name="seeds" value={registrationData.seeds} onChange={handleRegistrationChange} placeholder="e.g., Cotton (Bt), Soybean" />
                    </div>
                </div>
              )}
            </CardContent>
            <CardFooter className="flex justify-between">
              {registrationStage > 1 && (
                <Button variant="outline" onClick={handlePreviousStage} disabled={loading}>
                  Previous
                </Button>
              )}
              <div className={cn("flex w-full", registrationStage > 1 ? 'justify-end' : 'justify-center')}>
                {registrationStage < 3 ? (
                  <Button 
                    onClick={handleNextStage} 
                    disabled={loading || (registrationStage === 1 && (registrationData.mobileNumber.length !== 10 || registrationData.password.length < 6 || registrationData.name.length < 2))} 
                    className='w-full'
                  >
                    Next
                  </Button>
                ) : (
                  <Button onClick={handleRegister} disabled={loading} className="w-full">
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Register
                  </Button>
                )}
              </div>
            </CardFooter>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}
