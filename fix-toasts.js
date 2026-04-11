const fs = require('fs');
const path = require('path');
const d = [ 'udhari/UdhariFormDialog.tsx', 'udhari/AddPaymentDialog.tsx', 'girvi/GirviFormDialog.tsx', 'girvi/AddGirviPaymentDialog.tsx' ];
d.forEach(f => {
  const fp = path.join('./src/components', f);
  if (!fs.existsSync(fp)) return;
  let c = fs.readFileSync(fp, 'utf8');
  c = c.replace(/import \{ useToast \} from "@\/components\/ui\/use-toast";/g, 'import { toast } from "sonner";');
  c = c.replace(/const \{ toast \} = useToast\(\);/g, '');
  c = c.replace(/toast\(\{ title: "Success", description: "(.*?)" \}\);?/g, 'toast.success("$1");');
  // Need to handle result.error which isn't inside quotes
  c = c.replace(/toast\(\{ title: "Error", description: ([^,]+), variant: "destructive" \}\);?/g, 'toast.error($1);');
  fs.writeFileSync(fp, c);
});
