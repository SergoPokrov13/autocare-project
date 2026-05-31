┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│     users       │     │      cars       │     │    refuels      │
├─────────────────┤     ├─────────────────┤     ├─────────────────┤
│ id (PK)         │────<│ user_id (FK)    │     │ id (PK)         │
│ username        │     │ id (PK)         │────<│ car_id (FK)     │
│ email           │     │ brand           │     │ date            │
│ password_hash   │     │ model           │     │ mileage         │
│ created_at      │     │ year            │     │ liters          │
└─────────────────┘     │ initial_mileage │     │ price_per_liter │
                        │ current_mileage │     │ cost            │
                        │ created_at      │     │ consumption     │
                        └─────────────────┘     │ created_at      │
                                                └─────────────────┘

                        ┌─────────────────┐
                        │    repairs      │
                        ├─────────────────┤
                        │ id (PK)         │
                        │ car_id (FK)     │────<│ cars.id
                        │ date            │
                        │ mileage         │
                        │ description     │
                        │ cost            │
                        │ category        │
                        │ created_at      │
                        └─────────────────┘

Связи:
users.id 1────M cars.user_id
cars.id 1────M refuels.car_id
cars.id 1────M repairs.car_id