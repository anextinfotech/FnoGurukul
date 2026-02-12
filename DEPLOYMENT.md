# Deployment Instructions for Hostinger

Your website is now ready for deployment with fully functional forms backed by PHP.

## 1. Prepare Your Files
Ensure you have all the following files ready to upload:
- `index.html`
- `contact.html`
- `blog.html`
- `blog-post.html`
- `about-instructor.html`
- `admin.html`
- `styles.css`
- `script.js`
- `register.php` (New: Handles registration)
- `contact.php` (New: Handles contact form)
- `get_leads.php` (New: Handles admin lead download)
- All image files (`.png`, `.jpg`, etc.)

## 2. Upload to Hostinger
1.  Log in to your **Hostinger hPanel**.
2.  Navigate to **Websites** -> **Manage** -> **File Manager**.
3.  Open the `public_html` folder.
4.  Delete the default `default.php` file if it exists.
5.  **Upload** all the files listed above into the `public_html` folder.

## 3. Verify Functionality
1.  **Registration Form**: Open your website, click "Enroll Now", fill out the form, and submit. You should see a success message.
2.  **Contact Form**: Go to the Contact page, fill out the form, and submit.
3.  **Admin Panel**:
    - Scroll to the bottom of the page.
    - Add `?admin=true` to your URL (e.g., `www.yourwebsite.com/?admin=true`).
    - You will see a "Admin: Download Leads" button in the footer.
    - Click it and enter the password: **admin123**.
    - A CSV file with the leads will be downloaded.

## 4. Troubleshooting
- **Forms not working?**
    - Ensure your hosting plan supports PHP (Hostinger standard plans do).
    - Check if `leads.json` and `contact_messages.json` are created in your File Manager after a submission. If not, check folder permissions (should be 755 for `public_html`).
- **403 Forbidden on Admin Download?**
    - Ensure you entered the correct password (`admin123`).

## Notes
- The data is saved in `leads.json` and `contact_messages.json` on your server.
- **Security Warning**: The current setup uses a simple hardcoded password for the admin download. For a production site with sensitive data, consider upgrading to a database-backed system with secure authentication in the future.
