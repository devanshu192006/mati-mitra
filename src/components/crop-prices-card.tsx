
"use client";

import React from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

const cropPriceData = [
    { state: "Maharashtra", district: "Nagpur", crop: "Cotton", price: "₹7,200 / quintal" },
    { state: "Maharashtra", district: "Nagpur", crop: "Soybean", price: "₹4,500 / quintal" },
    { state: "Maharashtra", district: "Nagpur", crop: "Tur", price: "₹9,800 / quintal" },
    { state: "Maharashtra", district: "Pune", crop: "Onion", price: "₹2,100 / quintal" },
    { state: "Maharashtra", district: "Pune", crop: "Sugarcane", price: "₹3,100 / tonne" },
    { state: "Punjab", district: "Ludhiana", crop: "Wheat", price: "₹2,275 / quintal" },
    { state: "Punjab", district: "Ludhiana", crop: "Paddy", price: "₹2,183 / quintal" },
    { state: "Uttar Pradesh", district: "Lucknow", crop: "Wheat", price: "₹2,300 / quintal" },
    { state: "Uttar Pradesh", district: "Kanpur", crop: "Potato", price: "₹1,500 / quintal" },
    { state: "Madhya Pradesh", district: "Indore", crop: "Soybean", price: "₹4,600 / quintal" },
    { state: "Madhya Pradesh", district: "Bhopal", crop: "Gram", price: "₹6,000 / quintal" },
    { state: "Karnataka", district: "Bengaluru", crop: "Ragi", price: "₹3,800 / quintal" },
    { state: "Karnataka", district: "Mysuru", crop: "Maize", price: "₹2,100 / quintal" },
    { state: "Andhra Pradesh", district: "Guntur", crop: "Chilli", price: "₹15,000 / quintal" },
    { state: "Andhra Pradesh", district: "Kurnool", crop: "Groundnut", price: "₹6,500 / quintal" },
    { state: "Gujarat", district: "Ahmedabad", crop: "Cotton", price: "₹7,100 / quintal" },
    { state: "Gujarat", district: "Rajkot", crop: "Groundnut", price: "₹7,000 / quintal" },
    { state: "Rajasthan", district: "Jaipur", crop: "Mustard", price: "₹5,500 / quintal" },
    { state: "Rajasthan", district: "Jodhpur", crop: "Bajra", price: "₹2,150 / quintal" },
    { state: "West Bengal", district: "Kolkata", crop: "Jute", price: "₹5,000 / quintal" },
    { state: "Tamil Nadu", district: "Coimbatore", crop: "Coconut", price: "₹25 / piece" },
    { state: "Kerala", district: "Kochi", crop: "Rubber", price: "₹170 / kg" },
  ];
  

export function CropPricesCard({ className }: { className?: string }) {
  const [selectedState, setSelectedState] = React.useState("Maharashtra");
  const [selectedDistrict, setSelectedDistrict] = React.useState("All");

  const states = [...new Set(cropPriceData.map((d) => d.state))].sort();
  
  // Memoize districts based on selected state
  const districts = React.useMemo(() => {
    return ["All", ...new Set(cropPriceData.filter(d => d.state === selectedState).map((d) => d.district))].sort();
  }, [selectedState]);

  // Reset district when state changes
  React.useEffect(() => {
      setSelectedDistrict("All");
  }, [selectedState]);


  const filteredData = cropPriceData.filter(
    (item) =>
      item.state === selectedState &&
      (selectedDistrict === "All" || item.district === selectedDistrict)
  );

  return (
    <Card className={cn("flex flex-col", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="text-primary" />
          Crop Market Prices
        </CardTitle>
        <CardDescription>
          View current prices from various markets.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow space-y-4">
        <div className="flex gap-4">
          <Select value={selectedState} onValueChange={setSelectedState}>
            <SelectTrigger>
              <SelectValue placeholder="Select State" />
            </SelectTrigger>
            <SelectContent>
              {states.map((state) => (
                <SelectItem key={state} value={state}>
                  {state}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedDistrict} onValueChange={setSelectedDistrict}>
            <SelectTrigger>
              <SelectValue placeholder="Select District" />
            </SelectTrigger>
            <SelectContent>
              {districts.map((district) => (
                <SelectItem key={district} value={district}>
                  {district}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="overflow-auto max-h-60">
            <Table>
            <TableHeader className="sticky top-0 bg-card">
                <TableRow>
                <TableHead>Crop</TableHead>
                <TableHead>Market</TableHead>
                <TableHead className="text-right">Price</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {filteredData.length > 0 ? (
                    filteredData.map((item, index) => (
                    <TableRow key={index}>
                        <TableCell className="font-medium">{item.crop}</TableCell>
                        <TableCell>{item.district}</TableCell>
                        <TableCell className="text-right">{item.price}</TableCell>
                    </TableRow>
                    ))
                ) : (
                    <TableRow>
                        <TableCell colSpan={3} className="text-center text-muted-foreground">
                            No data available for this selection.
                        </TableCell>
                    </TableRow>
                )}
            </TableBody>
            </Table>
        </div>
      </CardContent>
    </Card>
  );
}
