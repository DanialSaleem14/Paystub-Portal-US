# Paystub Portal

A simple and user-friendly paystub management system built with React. This portal allows administrators to manage employee paystubs and employees to view their pay information.

## Features

### Admin Features
- **Login System**: Secure admin authentication
- **Dashboard**: Overview of system statistics
- **Paystub Management**: 
  - Add new paystubs
  - Edit existing paystubs
  - Delete paystubs
  - Filter by employee
- **Employee Management**: Add new employees
- **Automatic Calculations**: Tax and deduction calculations

### Employee Features
- **Login System**: Employee authentication
- **Dashboard**: Personal earnings overview
- **Paystub Viewing**: View all personal paystubs
- **Detailed Information**: Complete paystub breakdown
- **Sorting**: Sort by date, amount, etc.
- **Yearly Summary**: Annual earnings summary

## Demo Credentials

### Admin
- **User ID**: `admin`
- **Password**: `admin123`

### Employees
- **User ID**: `emp001`, **Password**: `emp123` (John Doe)
- **User ID**: `emp002`, **Password**: `emp123` (Jane Smith)
- **User ID**: `emp003`, **Password**: `emp123` (Mike Johnson)

## Installation & Setup

### Prerequisites
- Node.js (version 14 or higher)
- npm (comes with Node.js)

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Start Development Server
```bash
npm start
```
or
```bash
npm run dev
```

The application will open in your browser at `http://localhost:3000`

## Deployment Guide

### Option 1: Deploy to Netlify (Recommended for beginners)

1. **Build the application**:
   ```bash
   npm run build
   ```

2. **Create a Netlify account**:
   - Go to [netlify.com](https://netlify.com)
   - Sign up for a free account

3. **Deploy**:
   - Drag and drop the `build` folder to Netlify
   - Or connect your GitHub repository for automatic deployments

4. **Custom Domain** (Optional):
   - Add a custom domain in Netlify settings

### Option 2: Deploy to Vercel

1. **Install Vercel CLI**:
   ```bash
   npm i -g vercel
   ```

2. **Deploy**:
   ```bash
   vercel
   ```

3. **Follow the prompts**:
   - Link to existing project or create new
   - Configure settings

### Option 3: Deploy to GitHub Pages

1. **Install gh-pages**:
   ```bash
   npm install --save-dev gh-pages
   ```

2. **Add to package.json**:
   ```json
   {
     "homepage": "https://yourusername.github.io/paystub-portal",
     "scripts": {
       "predeploy": "npm run build",
       "deploy": "gh-pages -d build"
     }
   }
   ```

3. **Deploy**:
   ```bash
   npm run deploy
   ```

### Option 4: Deploy to Traditional Web Hosting

1. **Build the application**:
   ```bash
   npm run build
   ```

2. **Upload files**:
   - Upload the entire `build` folder contents to your web server
   - Ensure your server supports single-page applications (SPA)

3. **Configure server**:
   - Add redirect rules for client-side routing
   - For Apache, create `.htaccess`:
   ```apache
   RewriteEngine On
   RewriteBase /
   RewriteRule ^index\.html$ - [L]
   RewriteCond %{REQUEST_FILENAME} !-f
   RewriteCond %{REQUEST_FILENAME} !-d
   RewriteRule . /index.html [L]
   ```

## Project Structure

```
src/
├── components/
│   ├── AdminDashboard.js     # Admin interface
│   ├── EmployeeDashboard.js  # Employee interface
│   ├── Header.js             # Navigation header
│   ├── Login.js              # Authentication form
│   ├── PaystubDetails.js     # Detailed paystub view
│   ├── PaystubForm.js        # Add/Edit paystub form
│   └── PaystubList.js        # List of paystubs
├── contexts/
│   ├── AuthContext.js        # Authentication state
│   └── PaystubContext.js     # Paystub data management
├── App.js                    # Main application component
├── index.js                  # Application entry point
└── index.css                 # Global styles
```

## Configuration

### Adding New Employees

1. **Login as admin**
2. **Go to Admin Dashboard**
3. **Click "Add New Paystub"**
4. **Select "Add New Employee"**
5. **Enter employee details**

### Modifying Tax Rates

Edit `src/contexts/PaystubContext.js` and update the calculation percentages:

```javascript
deductions: {
  federalTax: paystubData.grossPay * 0.15,    // 15%
  stateTax: paystubData.grossPay * 0.04,      // 4%
  socialSecurity: paystubData.grossPay * 0.062, // 6.2%
  medicare: paystubData.grossPay * 0.0145,    // 1.45%
  // ... other deductions
}
```

### Changing Default Values

Modify default values in `PaystubContext.js`:

```javascript
const samplePaystubs = [
  // Add your sample data here
];
```

## Security Considerations

⚠️ **Important**: This is a demo application. For production use:

1. **Implement proper authentication** (JWT tokens, OAuth, etc.)
2. **Use a real database** (PostgreSQL, MongoDB, etc.)
3. **Add input validation** and sanitization
4. **Implement HTTPS**
5. **Add rate limiting**
6. **Use environment variables** for sensitive data
7. **Implement proper error handling**

## Troubleshooting

### Common Issues

1. **Port already in use**:
   ```bash
   # Kill process on port 3000
   npx kill-port 3000
   # Or use different port
   PORT=3001 npm start
   ```

2. **Build fails**:
   ```bash
   # Clear cache and reinstall
   rm -rf node_modules package-lock.json
   npm install
   ```

3. **Routing issues after deployment**:
   - Ensure your hosting provider supports SPA routing
   - Add redirect rules as mentioned in deployment guide

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review the code comments
3. Ensure all dependencies are installed correctly

## License

This project is for educational/demo purposes. Feel free to modify and use as needed.

---

**Happy coding!** 🚀
