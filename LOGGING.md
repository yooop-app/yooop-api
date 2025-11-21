# Logging Documentation

This application includes comprehensive error logging, with special focus on JWT authentication errors.

## Configuration

Logging is controlled via environment variables in your `.env` file:

```bash
# Set to 'true' to enable file logging, 'false' to only log to console
LOG_TO_FILE=false

# Directory where log files will be stored (default: logs)
LOG_DIR=logs
```

## Log Files

When `LOG_TO_FILE=true`, logs are written to three separate files:

### 1. `logs/all.log`

Contains all logs (info, warn, error)

### 2. `logs/errors.log`

Contains only error-level logs

### 3. `logs/jwt-errors.log`

Contains only JWT authentication errors (highly useful for security monitoring)

## Usage

### Console Only (Default)

```bash
# Development
npm run dev

# Production
npm start
```

Logs will appear in your terminal only.

### File Logging

```bash
# Enable file logging
LOG_TO_FILE=true npm run dev

# Or update your .env file
LOG_TO_FILE=true
```

Logs will be written to both console AND files.

### Custom Log Directory

```bash
# Use a custom directory
LOG_DIR=/var/log/yooop-api npm start
```

## Log Format

All logs are in structured JSON format:

```json
{
  "timestamp": "2025-10-27T12:38:36.513Z",
  "level": "warn",
  "message": "JWT Authentication Error",
  "errorType": "TOKEN_EXPIRED",
  "errorMessage": "Token has expired",
  "errorCode": 101,
  "endpoint": "/profile",
  "method": "GET",
  "userId": "68ff67cca89d38ba78b2a6c3",
  "ip": "::ffff:127.0.0.1",
  "userAgent": "Mozilla/5.0..."
}
```

## JWT Error Types

| Error Type          | Error Code | Description                                   |
| ------------------- | ---------- | --------------------------------------------- |
| AUTHORIZATION_TOKEN | 1          | No token provided or missing "Bearer " prefix |
| INVALID_TOKEN       | 100        | Token format is invalid                       |
| TOKEN_EXPIRED       | 101        | Token has expired                             |
| JWT_MALFORMED       | 102        | Token signature is invalid                    |
| USER_NOT_FOUND      | 11         | Valid token but user doesn't exist/inactive   |

## Production Deployment

### Option 1: Using PM2 with File Logging

```bash
# Enable file logging in production
LOG_TO_FILE=true pm2 start dist/index.js --name yooop-api
```

### Option 2: Redirect stdout to files

```bash
# Without file logging enabled (use OS-level redirection)
npm start >> /var/log/yooop-api/app.log 2>&1
```

### Option 3: Use with log rotation

Install logrotate configuration:

```bash
# /etc/logrotate.d/yooop-api
/home/user/yooop-api/logs/*.log {
    daily
    rotate 14
    compress
    delaycompress
    missingok
    notifempty
    create 0640 user user
    sharedscripts
}
```

## Integration with Log Services

The structured JSON format makes it easy to integrate with:

- **AWS CloudWatch Logs**: Use CloudWatch agent to ship logs
- **Datadog**: Install Datadog agent and point to log directory
- **Elasticsearch/ELK**: Use Filebeat to ship to Elasticsearch
- **Splunk**: Configure Splunk forwarder

Example CloudWatch agent config:

```json
{
  "logs": {
    "logs_collected": {
      "files": {
        "collect_list": [
          {
            "file_path": "/home/user/yooop-api/logs/all.log",
            "log_group_name": "/yooop-api/all",
            "log_stream_name": "{instance_id}"
          },
          {
            "file_path": "/home/user/yooop-api/logs/jwt-errors.log",
            "log_group_name": "/yooop-api/jwt-errors",
            "log_stream_name": "{instance_id}"
          }
        ]
      }
    }
  }
}
```

## Monitoring JWT Errors

### View recent JWT errors:

```bash
tail -f logs/jwt-errors.log | jq .
```

### Count errors by type:

```bash
cat logs/jwt-errors.log | jq -r '.errorType' | sort | uniq -c
```

### Find errors for specific user:

```bash
cat logs/jwt-errors.log | jq 'select(.userId=="USER_ID_HERE")'
```

### Count errors by endpoint:

```bash
cat logs/jwt-errors.log | jq -r '.endpoint' | sort | uniq -c | sort -nr
```

## Tips

1. **Development**: Keep `LOG_TO_FILE=false` for cleaner terminal output
2. **Staging/Production**: Set `LOG_TO_FILE=true` to persist logs
3. **Monitor `jwt-errors.log`**: This file helps identify authentication issues
4. **Set up alerts**: Alert on spike in TOKEN_EXPIRED or JWT_MALFORMED errors
5. **Review regularly**: Check for unusual patterns (same IP, many failed attempts)
6. **Rotate logs**: Use logrotate or similar to prevent disk space issues

## Security Considerations

- Log files may contain sensitive information (IPs, user IDs)
- Ensure log directory has proper permissions (750 or 640)
- Do NOT commit log files to version control (already in .gitignore)
- Consider encrypting logs at rest in production
- Comply with GDPR/data retention policies when storing user data in logs
