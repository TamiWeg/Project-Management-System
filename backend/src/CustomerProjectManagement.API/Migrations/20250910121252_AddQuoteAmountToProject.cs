using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CustomerProjectManagement.API.Migrations
{
    /// <inheritdoc />
    public partial class AddQuoteAmountToProject : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<decimal>(
                name: "QuoteAmount",
                table: "Projects",
                type: "decimal(18,2)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "QuoteAmount",
                table: "Projects");
        }
    }
}
