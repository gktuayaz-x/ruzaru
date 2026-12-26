using System.Diagnostics;
using Microsoft.Win32;
using System.Windows.Forms;

namespace Ruzaru.Launcher;

internal static class Program
{
    private const string ClientFileName = "RobloxPlayerBeta.exe";

    [STAThread]
    private static void Main(string[] args)
    {
        try
        {
            if (args.Length == 0)
            {
                Install();
                return;
            }

            if (!IsOpenClientRequest(args))
            {
                throw new InvalidOperationException("This launcher only accepts the ruzaru://open request.");
            }

            var clientPath = GetClientPath();
            if (clientPath is null)
            {
                return;
            }

            Process.Start(new ProcessStartInfo
            {
                FileName = clientPath,
                WorkingDirectory = Path.GetDirectoryName(clientPath)!,
                UseShellExecute = true
            });
        }
        catch (Exception exception)
        {
            MessageBox.Show(
                exception.Message,
                "Ruzaru Launcher",
                MessageBoxButtons.OK,
                MessageBoxIcon.Error);
        }
    }

    private static void Install()
    {
        var sourcePath = Environment.ProcessPath
            ?? throw new InvalidOperationException("Could not locate the launcher executable.");
        var installDirectory = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            "Programs",
            "RuzaruLauncher");
        var installPath = Path.Combine(installDirectory, "RuzaruLauncher.exe");

        Directory.CreateDirectory(installDirectory);
        if (!Path.GetFullPath(sourcePath).Equals(installPath, StringComparison.OrdinalIgnoreCase))
        {
            File.Copy(sourcePath, installPath, true);
        }

        RegisterProtocol(installPath);
        var clientPath = GetClientPath();
        MessageBox.Show(
            clientPath is null
                ? "Ruzaru Launcher was installed. You can choose RobloxPlayerBeta.exe the next time you open it."
                : "Ruzaru Launcher is installed and ready.",
            "Ruzaru Launcher",
            MessageBoxButtons.OK,
            MessageBoxIcon.Information);
    }

    private static void RegisterProtocol(string launcherPath)
    {
        using var protocolKey = Registry.CurrentUser.CreateSubKey(@"Software\Classes\ruzaru");
        if (protocolKey is null)
        {
            throw new InvalidOperationException("Could not register the ruzaru:// link for this Windows user.");
        }

        protocolKey.SetValue("", "URL:Ruzaru Protocol");
        protocolKey.SetValue("URL Protocol", "");
        using var commandKey = protocolKey.CreateSubKey(@"shell\open\command");
        if (commandKey is null)
        {
            throw new InvalidOperationException("Could not register the ruzaru:// link for this Windows user.");
        }

        commandKey.SetValue("", $"\"{launcherPath}\" \"%1\"");
    }

    private static bool IsOpenClientRequest(string[] args)
    {
        if (args.Length != 1 || !Uri.TryCreate(args[0], UriKind.Absolute, out var request))
        {
            return false;
        }

        return request.Scheme.Equals("ruzaru", StringComparison.OrdinalIgnoreCase)
            && request.Host.Equals("open", StringComparison.OrdinalIgnoreCase)
            && (request.AbsolutePath.Length == 0 || request.AbsolutePath == "/")
            && request.UserInfo.Length == 0
            && request.Port == -1
            && request.Query.Length == 0
            && request.Fragment.Length == 0;
    }

    private static string? GetClientPath()
    {
        var settingsDirectory = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            "Ruzaru");
        var settingsPath = Path.Combine(settingsDirectory, "client-path.txt");

        if (File.Exists(settingsPath))
        {
            var configuredPath = File.ReadAllText(settingsPath).Trim();
            if (IsClientExecutable(configuredPath))
            {
                return configuredPath;
            }
        }

        using var picker = new OpenFileDialog
        {
            Title = "Choose RobloxPlayerBeta.exe",
            Filter = "Roblox client (RobloxPlayerBeta.exe)|RobloxPlayerBeta.exe",
            CheckFileExists = true,
            CheckPathExists = true,
            Multiselect = false
        };

        if (picker.ShowDialog() != DialogResult.OK)
        {
            return null;
        }

        if (!IsClientExecutable(picker.FileName))
        {
            throw new InvalidOperationException($"Select a file named {ClientFileName}.");
        }

        Directory.CreateDirectory(settingsDirectory);
        File.WriteAllText(settingsPath, picker.FileName);
        return picker.FileName;
    }

    private static bool IsClientExecutable(string path)
    {
        return Path.GetFileName(path).Equals(ClientFileName, StringComparison.OrdinalIgnoreCase)
            && File.Exists(path);
    }
}
