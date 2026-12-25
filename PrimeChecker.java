public class PrimeChecker {

    public static boolean isPrime(int number) {
        if (number <= 1) {
            return false;
        }
        if (number == 2) {
            return true;
        }

        if (number % 2 == 0) {
            return false;
            
        }
        for (int i = 3; i * i <= number; i += 2) {
            if (number % i == 0) {
                return false;
            }
        }
        return true;
    }

    public static void main(String[] args) {
        int n = 29;
        System.out.println(n + " is " + (isPrime(n) ? "prime" : "not prime"));
    }
}
