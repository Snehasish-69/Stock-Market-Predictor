# Entity-Relationship Diagram

## Tables

| Table | Purpose |
|-------|---------|
| `users` | Accounts & credentials |
| `settings` | Per-user UI / alert prefs |
| `portfolio_holdings` | Current positions |
| `transactions` | Buy/sell ledger |
| `watchlist` | Tracked symbols + AI alerts |
| `predictions` | Stored AI trend calls |
| `chat_history` | Assistant transcripts |
| `news` | Cached headlines + sentiment |

## ER Diagram (Mermaid)

```mermaid
erDiagram
  users ||--o{ portfolio_holdings : owns
  users ||--o{ transactions : records
  users ||--o{ watchlist : tracks
  users ||--o{ predictions : requests
  users ||--o{ chat_history : chats
  users ||--o| settings : configures

  users {
    int id PK
    string email UK
    string username UK
    string hashed_password
    bool is_active
    string reset_token
    datetime created_at
  }

  settings {
    int id PK
    int user_id FK
    string theme
    string preferred_model
    bool ai_alerts
  }

  portfolio_holdings {
    int id PK
    int user_id FK
    string symbol
    decimal quantity
    decimal avg_buy_price
    string sector
  }

  transactions {
    int id PK
    int user_id FK
    string symbol
    string transaction_type
    decimal quantity
    decimal price
    datetime executed_at
  }

  watchlist {
    int id PK
    int user_id FK
    string symbol
    bool is_favorite
    string ai_alert_status
  }

  predictions {
    int id PK
    int user_id FK
    string symbol
    string trend
    float confidence
    json probabilities
    string model_used
    text explanation
  }

  chat_history {
    int id PK
    int user_id FK
    string session_id
    string role
    text content
  }

  news {
    int id PK
    string symbol
    string title
    string sentiment_label
    float sentiment_score
    datetime published_at
  }
```

## Notes

- Schema is auto-created on API startup via `Base.metadata.create_all` (suitable for demos).
- For production, manage schema with Alembic migrations under `database/migrations`.
