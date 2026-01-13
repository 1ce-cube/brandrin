using System.Security.Cryptography;
using System.Text;

namespace brandrin.Services;

/// <summary>
/// Password hasher using Microsoft's native PBKDF2 (Rfc2898DeriveBytes)
/// This is the same algorithm used by ASP.NET Core Identity
/// </summary>
public static class PasswordHasher
{
    private const int SaltSize = 16; // 128 bits
    private const int HashSize = 32; // 256 bits
    private const int Iterations = 100000; // PBKDF2 iteration count (same as ASP.NET Core Identity default)

    /// <summary>
    /// Hashes a password using PBKDF2
    /// </summary>
    /// <param name="password">The password to hash</param>
    /// <returns>A base64-encoded string containing the salt, iterations, and hash</returns>
        public static string HashPassword(string password)
        {
            if (string.IsNullOrWhiteSpace(password))
            {
                throw new ArgumentException("Password cannot be null or empty.", nameof(password));
            }

            // Generate a random salt
            byte[] salt = RandomNumberGenerator.GetBytes(SaltSize);

            // Hash the password with the salt
            byte[] hash = Rfc2898DeriveBytes.Pbkdf2(
                Encoding.UTF8.GetBytes(password),
                salt,
                Iterations,
                HashAlgorithmName.SHA256,
                HashSize
            );

            // Combine salt, iterations, and hash into a single byte array
            // Format: [salt (16 bytes)][iterations (4 bytes)][hash (32 bytes)]
            byte[] hashBytes = new byte[SaltSize + 4 + HashSize];
            Array.Copy(salt, 0, hashBytes, 0, SaltSize);
            Array.Copy(BitConverter.GetBytes(Iterations), 0, hashBytes, SaltSize, 4);
            Array.Copy(hash, 0, hashBytes, SaltSize + 4, HashSize);

            return Convert.ToBase64String(hashBytes);
        }

    /// <summary>
    /// Verifies a password against a hash
    /// </summary>
    /// <param name="password">The password to verify</param>
    /// <param name="hashedPassword">The stored hash to verify against</param>
    /// <returns>True if the password matches, false otherwise</returns>
    public static bool VerifyPassword(string password, string hashedPassword)
    {
        if (string.IsNullOrWhiteSpace(password))
        {
            return false;
        }

        if (string.IsNullOrWhiteSpace(hashedPassword))
        {
            return false;
        }

        try
        {
            // Decode the hash
            byte[] hashBytes = Convert.FromBase64String(hashedPassword);

            // Extract the salt, iterations, and hash
            if (hashBytes.Length != SaltSize + 4 + HashSize)
            {
                return false; // Invalid hash format
            }

            byte[] salt = new byte[SaltSize];
            Array.Copy(hashBytes, 0, salt, 0, SaltSize);

            int iterations = BitConverter.ToInt32(hashBytes, SaltSize);

            byte[] storedHash = new byte[HashSize];
            Array.Copy(hashBytes, SaltSize + 4, storedHash, 0, HashSize);

            // Hash the provided password with the extracted salt and iterations
            byte[] computedHash = Rfc2898DeriveBytes.Pbkdf2(
                Encoding.UTF8.GetBytes(password),
                salt,
                iterations,
                HashAlgorithmName.SHA256,
                HashSize
            );

            // Compare the hashes using constant-time comparison to prevent timing attacks
            return CryptographicOperations.FixedTimeEquals(computedHash, storedHash);
        }
        catch
        {
            return false; // Invalid hash format or other error
        }
    }
}




