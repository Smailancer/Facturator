# Invite API Documentation

This API allows admins to manage invite codes programmatically.

## Base URL
`https://facturator.hivedigit.org/api`

## Authentication
Required Header: `Authorization: Bearer YOUR_TOKEN` 
OR Query Param: `?token=YOUR_TOKEN`

(You can get your token from `localStorage.getItem('auth_token')` in the browser console after logging in)

## Endpoints

### 1. Generate Invite Code
Create a new invite code that expires in 7 days.

- **URL:** `/invite.php`
- **Method:** `POST`
- **Response:**
  ```json
  {
    "success": true,
    "code": "A1B2C3D4E5F67890",
    "expires_at": "2026-01-29 12:00:00"
  }
  ```

### 2. List Invite Codes
Get all active and used invite codes.

- **URL:** `/invite.php`
- **Method:** `GET`
- **Response:** Array of invite objects

### 3. Delete Invite Code
- **URL:** `/invite.php?id=123`
- **Method:** `DELETE`

## Example (cURL)

```bash
curl -X POST "https://facturator.hivedigit.org/api/invite.php?token=YOUR_TOKEN_HERE"
```
