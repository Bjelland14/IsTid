using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace IsTid.Migrations
{
    /// <inheritdoc />
    public partial class UpdateIceRinkNames : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "IceRinks",
                keyColumn: "Id",
                keyValue: 1,
                columns: new[] { "Address", "Name" },
                values: new object[] { "", "Pilå Ishall" });

            migrationBuilder.InsertData(
                table: "IceRinks",
                columns: new[] { "Id", "Address", "Name" },
                values: new object[] { 2, "", "Vågen Ishall" });

            migrationBuilder.UpdateData(
                table: "IceSurfaces",
                keyColumn: "Id",
                keyValue: 1,
                column: "Name",
                value: "Hovedbanen");

            migrationBuilder.UpdateData(
                table: "IceSurfaces",
                keyColumn: "Id",
                keyValue: 2,
                columns: new[] { "IceRinkId", "Name" },
                values: new object[] { 2, "Hovedbanen" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "IceRinks",
                keyColumn: "Id",
                keyValue: 2);

            migrationBuilder.UpdateData(
                table: "IceRinks",
                keyColumn: "Id",
                keyValue: 1,
                columns: new[] { "Address", "Name" },
                values: new object[] { "Isveien 1", "Nordbyen Ishall" });

            migrationBuilder.UpdateData(
                table: "IceSurfaces",
                keyColumn: "Id",
                keyValue: 1,
                column: "Name",
                value: "Bane 1");

            migrationBuilder.UpdateData(
                table: "IceSurfaces",
                keyColumn: "Id",
                keyValue: 2,
                columns: new[] { "IceRinkId", "Name" },
                values: new object[] { 1, "Bane 2" });
        }
    }
}
