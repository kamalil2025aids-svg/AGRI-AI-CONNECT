const fs = require('fs');
const path = require('path');

const walkSync = function(dir, filelist) {
  let files = fs.readdirSync(dir);
  filelist = filelist || [];
  files.forEach(function(file) {
    if (fs.statSync(dir + '/' + file).isDirectory()) {
      filelist = walkSync(dir + '/' + file, filelist);
    }
    else {
      filelist.push(path.join(dir, file));
    }
  });
  return filelist;
};

const filesList = walkSync('./src/components/screens');
filesList.forEach(file => {
  if (file.endsWith('.tsx')) {
    let content = fs.readFileSync(file, 'utf8');
    let changed = false;
    
    // Quick regex to find exact matches of "Banana"
    if (content.includes('Banana') || content.includes('🍌')) {
      if (!content.includes('selectedProduct') && content.includes('useApp')) {
        content = content.replace('const { setCurrentScreen } = useApp();', 'const { setCurrentScreen, selectedProduct } = useApp();');
      }
      
      // Some files might not have useApp at all, if they have it we do the replacements
      // Replace hardcoded strings
      content = content.replace(/\"Banana\"/g, 'selectedProduct.name');
      content = content.replace(/>Banana</g, '>{selectedProduct.name}<');
      
      content = content.replace(/Banana 🍌/g, '{selectedProduct.name} {selectedProduct.emoji}');
      content = content.replace(/ 🍌/g, ' {selectedProduct.emoji}');
      
      // for other places in text
      content = content.replace(/ Banana /g, ' {selectedProduct.name} ');
      content = content.replace(/Banana/g, '{selectedProduct.name}');
      content = content.replace(/🍌/g, '{selectedProduct.emoji}');
      
      // Clean up multiple interpolations
      content = content.replace(/\{selectedProduct\.name\}\{selectedProduct\.name\}/g, '{selectedProduct.name}');
      
      fs.writeFileSync(file, content);
      console.log('Updated: ' + file);
    }
  }
});
