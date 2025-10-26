-- Check if QuoteAmount column exists and add it if not
IF NOT EXISTS (
    SELECT * 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_NAME = 'Projects' 
    AND COLUMN_NAME = 'QuoteAmount'
)
BEGIN
    ALTER TABLE Projects
    ADD QuoteAmount decimal(18,2) NULL;
    
    PRINT 'QuoteAmount column added successfully';
END
ELSE
BEGIN
    PRINT 'QuoteAmount column already exists';
END