// complete-static-conversion.js
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

async function convertToStaticSite(inputDir, outputDir) {
  const files = fs.readdirSync(inputDir);
  
  for (const file of files) {
    if (!file.endsWith('.html')) continue;
    
    const filePath = path.join(inputDir, file);
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Parse with JSDOM
    const dom = new JSDOM(content);
    const document = dom.window.document;
    
    // 1. Remove Next.js specific scripts
    const nextJsScripts = document.querySelectorAll(
      'script[src*="_next"], script#__NEXT_DATA__, script[src*="next/static"]'
    );
    nextJsScripts.forEach(script => script.remove());
    
    // 2. Replace dynamic content with static text
    // You can customize this based on your needs
    const textReplacements = {
      'h1:first-of-type': 'Welcome to Our Static Site',
      '.site-title': 'My Company Name',
      '.hero-description': 'This is now a completely static website.'
    };
    
    Object.entries(textReplacements).forEach(([selector, newText]) => {
      const element = document.querySelector(selector);
      if (element) {
        element.textContent = newText;
      }
    });
    
    // 3. Add meta tag to prevent JavaScript execution
    const meta = document.createElement('meta');
    meta.setAttribute('http-equiv', 'Content-Security-Policy');
    meta.setAttribute('content', "script-src 'none'");
    document.head.appendChild(meta);
    
    // 4. Save the modified file
    const outputPath = path.join(outputDir, file);
    fs.writeFileSync(outputPath, dom.serialize());
    
    console.log(`Converted: ${file}`);
  }
}

convertToStaticSite('./cloned-site', './static-site');