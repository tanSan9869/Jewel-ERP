const fs = require('fs');
const path = require('path');

const dirs = ['girvi', 'employees', 'udhari', 'transactions', 'inventory', 'customers', 'billing'];
const root = path.join(__dirname, 'src', 'components');

dirs.forEach(dir => {
  const dirPath = path.join(root, dir);
  if (!fs.existsSync(dirPath)) return;
  const files = fs.readdirSync(dirPath);
  
  files.forEach(file => {
    if (file.endsWith('.tsx')) {
      const filePath = path.join(dirPath, file);
      let content = fs.readFileSync(filePath, 'utf8');
      
      const regex = /<DialogTrigger\s+asChild>\s*(<Button[^>]*>[\s\S]*?<\/Button>)\s*<\/DialogTrigger>/g;
      const LinkRegex = /<DialogTrigger\s+asChild>\s*(<div[^>]*>[\s\S]*?<\/div>)\s*<\/DialogTrigger>/g;
      
      let modified = false;

      if (regex.test(content)) {
        content = content.replace(regex, (match, node) => {
          return `<DialogTrigger render={${node}} />`;
        });
        modified = true;
      }
      
      if (LinkRegex.test(content)) {
        content = content.replace(LinkRegex, (match, node) => {
          return `<DialogTrigger render={${node}} />`;
        });
        modified = true;
      }
      
      if (modified) {
        fs.writeFileSync(filePath, content);
        console.log(`Fixed: ${filePath}`);
      }
    }
  });
});
