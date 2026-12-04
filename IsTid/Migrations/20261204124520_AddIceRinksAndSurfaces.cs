using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace IsTid.Migrations
{
    /// <inheritdoc />
    public partial class AddIceRinksAndSurfaces : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "IceSurface",
                table: "Bookings");

            migrationBuilder.AddColumn<int>(
                name: "IceSurfaceId",
                table: "Bookings",
                type: "INTEGER",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateTable(
                name: "IceRinks",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    Name = table.Column<string>(type: "TEXT", nullable: false),
                    Address = table.Column<string>(type: "TEXT", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_IceRinks", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "IceSurfaces",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    Name = table.Column<string>(type: "TEXT", nullable: false),
                    IceRinkId = table.Column<int>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_IceSurfaces", x => x.Id);
                    table.ForeignKey(
                        name: "FK_IceSurfaces_IceRinks_IceRinkId",
                        column: x => x.IceRinkId,
                        principalTable: "IceRinks",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.InsertData(
                table: "IceRinks",
                columns: new[] { "Id", "Address", "Name" },
                values: new object[] { 1, "Isveien 1", "Nordbyen Ishall" });

            migrationBuilder.InsertData(
                table: "IceSurfaces",
                columns: new[] { "Id", "IceRinkId", "Name" },
                values: new object[,]
                {
                    { 1, 1, "Bane 1" },
                    { 2, 1, "Bane 2" }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Bookings_IceSurfaceId",
                table: "Bookings",
                column: "IceSurfaceId");

            migrationBuilder.CreateIndex(
                name: "IX_IceSurfaces_IceRinkId",
                table: "IceSurfaces",
                column: "IceRinkId");

            migrationBuilder.AddForeignKey(
                name: "FK_Bookings_IceSurfaces_IceSurfaceId",
                table: "Bookings",
                column: "IceSurfaceId",
                principalTable: "IceSurfaces",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Bookings_IceSurfaces_IceSurfaceId",
                table: "Bookings");

            migrationBuilder.DropTable(
                name: "IceSurfaces");

            migrationBuilder.DropTable(
                name: "IceRinks");

            migrationBuilder.DropIndex(
                name: "IX_Bookings_IceSurfaceId",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "IceSurfaceId",
                table: "Bookings");

            migrationBuilder.AddColumn<string>(
                name: "IceSurface",
                table: "Bookings",
                type: "TEXT",
                nullable: false,
                defaultValue: "");
        }
    }
}
