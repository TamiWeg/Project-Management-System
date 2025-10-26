using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CustomerProjectManagement.API.Migrations
{
    /// <inheritdoc />
    public partial class FixQuoteAmountColumn : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"
                IF NOT EXISTS(SELECT * FROM sys.columns 
                            WHERE Name = N'QuoteAmount' 
                            AND Object_ID = Object_ID(N'dbo.Projects'))
                BEGIN
                    ALTER TABLE Projects ADD QuoteAmount decimal(18,2) NULL
                END
            ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {

        }
    }
}
