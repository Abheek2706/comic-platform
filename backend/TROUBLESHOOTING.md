# MongoDB Connection Troubleshooting

If you are seeing errors like `Could not connect to any servers in your MongoDB Atlas cluster` or `bad auth`, follow these steps to fix it.

## 1. Whitelist Your IP Address (Most Common Fix)

MongoDB Atlas blocks all connections by default. You must explicitly allow your IP address.

1.  Log in to [MongoDB Atlas](https://cloud.mongodb.com).
2.  In the left sidebar, under **Security**, click **Network Access**.
3.  Click the green **+ Add IP Address** button.
4.  Click **Add Current IP Address**.
    *   *Alternative:* If you move locations often, you can select **Allow Access From Anywhere (0.0.0.0/0)**, though this is less secure.
5.  Click **Confirm**.
6.  Wait 1-2 minutes for the changes to deploy.
7.  Restart your backend server (`npm run dev`).

## 2. Verify Username and Password

If you see `bad auth : authentication failed`:

1.  Go to **Database Access** in the left sidebar.
2.  Check if the user `b240093_db_user` exists.
3.  If not, create it.
4.  If it exists, click **Edit** -> **Edit Password** to reset it.
5.  Set the password to `abheek1234` (or whatever is in your `.env` file).
6.  Click **Update User**.

## 3. Check Connection String

Ensure your `.env` file has the correct connection string format (no quotes, no spaces):

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-address>/comic-platform?retryWrites=true&w=majority
```

## 4. Firewall / VPN

*   If you are on a restricted network (University, Corporate, etc.), they might obstruct port `27017`.
*   Try connecting via a personal Mobile Hotspot to test if it's a network issue.
