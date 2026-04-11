import { getSettings } from "@/app/actions/settings";
import { StoreSettingsForm } from "@/components/settings/StoreSettingsForm";
import { PricingSettingsForm } from "@/components/settings/PricingSettingsForm";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const metadata = {
  title: "Settings | Jewellery ERP",
};

export default async function SettingsPage() {
  const dbResult = await getSettings();
  
  const settings = dbResult.success ? dbResult.settings : { goldRate: 0 };
  const storeSettings = dbResult.success ? dbResult.storeSettings : {};

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
      </div>
      
      <Tabs defaultValue="general" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="pricing">Pricing Defaults</TabsTrigger>
        </TabsList>
        
        <TabsContent value="general" className="max-w-2xl">
          <StoreSettingsForm initialData={storeSettings} />
        </TabsContent>
        
        <TabsContent value="pricing" className="max-w-2xl">
          <PricingSettingsForm initialData={settings} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
