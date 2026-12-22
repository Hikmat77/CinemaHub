namespace Domain.Constants;

public static class Roles
{
    public const string SuperAdmin = "SuperAdmin", Admin = "Admin", Manager = "Manager", Cashier = "Cashier",
        Controller = "Controller", BarEmployee = "BarEmployee", Customer = "Customer";
    public const string Admins = "SuperAdmin,Admin";
    public const string Managers = "SuperAdmin,Admin,Manager";
    public const string Desk = "SuperAdmin,Admin,Manager,Cashier";
    public static readonly string[] Employees = { Admin, Manager, Cashier, Controller, BarEmployee };
    public static readonly string[] All = { SuperAdmin, Admin, Manager, Cashier, Controller, BarEmployee, Customer };
}
