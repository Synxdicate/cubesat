-- Table: uploads
CREATE TABLE IF NOT EXISTS uploads (
    id SERIAL PRIMARY KEY,
    filename VARCHAR(255) NOT NULL,
    filepath TEXT NOT NULL,
    size INTEGER NOT NULL,
    status VARCHAR(50) DEFAULT 'uploaded',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    transmitted_at TIMESTAMP
);

-- Indexes for uploads table
CREATE INDEX IF NOT EXISTS idx_uploads_filename ON uploads (filename);
CREATE INDEX IF NOT EXISTS idx_uploads_created_at ON uploads (created_at);


-- Table: transmission_logs
CREATE TABLE IF NOT EXISTS transmission_logs (
    id SERIAL PRIMARY KEY,
    upload_id INTEGER REFERENCES uploads(id) ON DELETE CASCADE, -- เพิ่ม ON DELETE CASCADE เพื่อลบ logs หาก upload ถูกลบ
    chunk_number INTEGER,
    status VARCHAR(20), -- 'sent', 'ack', 'nack', 'retry'
    message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for transmission_logs table
CREATE INDEX IF NOT EXISTS idx_transmission_logs_upload_id ON transmission_logs (upload_id);


-- Table: system_logs
CREATE TABLE IF NOT EXISTS system_logs (
    id SERIAL PRIMARY KEY,
    log_type VARCHAR(20), -- 'info', 'error', 'warning', 'success'
    message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for system_logs table
CREATE INDEX IF NOT EXISTS idx_system_logs_log_type ON system_logs (log_type);
CREATE INDEX IF NOT EXISTS idx_system_logs_created_at ON system_logs (created_at);
