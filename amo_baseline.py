import numpy as np

def sphere(x):
    return np.sum(x ** 2)

def rastrigin(x):
    return 10 * len(x) + np.sum(x ** 2 - 10 * np.cos(2 * np.pi * x))

def ackley(x):
    d = len(x)
    return (-20 * np.exp(-0.2 * np.sqrt(np.sum(x ** 2) / d))
            - np.exp(np.sum(np.cos(2 * np.pi * x)) / d) + 20 + np.e)

def rosenbrock(x):
    return np.sum(100 * (x[1:] - x[:-1] ** 2) ** 2 + (x[:-1] - 1) ** 2)

def griewank(x):
    i = np.arange(1, len(x) + 1)
    return 1 + np.sum(x ** 2) / 4000 - np.prod(np.cos(x / np.sqrt(i)))


def amo(objective, dimensions=30, population_size=30, iterations=500,
        lower_bound=-5.12, upper_bound=5.12, seed=None):
    rng = np.random.default_rng(seed)

    population = rng.uniform(
        lower_bound, upper_bound, (population_size, dimensions)
    )
    fitness = np.array([objective(ind) for ind in population])
    best_index = np.argmin(fitness)
    best_position = population[best_index].copy()
    best_fitness = fitness[best_index]
    history = [best_fitness]

    for _ in range(iterations):
        old_population = population.copy()
        old_fitness = fitness.copy()

        # 1) Migration: ring neighborhood of five individuals
        migrated = old_population.copy()
        for i in range(population_size):
            neighbors = [
                (i - 2) % population_size,
                (i - 1) % population_size,
                i,
                (i + 1) % population_size,
                (i + 2) % population_size
            ]
            neighbor_index = rng.choice(neighbors)
            delta = rng.normal(0.0, 1.0, dimensions)
            migrated[i] = old_population[i] + delta * (
                old_population[neighbor_index] - old_population[i]
            )

        migrated = np.clip(migrated, lower_bound, upper_bound)
        migrated_fitness = np.array([objective(ind) for ind in migrated])

        improve = migrated_fitness < fitness
        population[improve] = migrated[improve]
        fitness[improve] = migrated_fitness[improve]

        # Update global best after migration
        current_best = np.argmin(fitness)
        if fitness[current_best] < best_fitness:
            best_fitness = fitness[current_best]
            best_position = population[current_best].copy()

        # 2) Population updating: best gets Pa=1, worst gets Pa=1/NP
        order = np.argsort(fitness)  # minimization: best to worst
        rank = np.empty(population_size, dtype=int)
        rank[order] = np.arange(1, population_size + 1)
        pa = (population_size - rank + 1) / population_size

        old_population = population.copy()
        old_fitness = fitness.copy()
        for i in range(population_size):
            if rng.random() > pa[i]:
                choices = np.array([j for j in range(population_size) if j != i])
                r1, r2 = rng.choice(choices, size=2, replace=False)
                candidate = (
                    old_population[r1]
                    + rng.random(dimensions) * (best_position - old_population[i])
                    + rng.random(dimensions) * (old_population[r2] - old_population[i])
                )
                candidate = np.clip(candidate, lower_bound, upper_bound)
                candidate_fitness = objective(candidate)
                if candidate_fitness < fitness[i]:
                    population[i] = candidate
                    fitness[i] = candidate_fitness

        current_best = np.argmin(fitness)
        if fitness[current_best] < best_fitness:
            best_fitness = fitness[current_best]
            best_position = population[current_best].copy()

        history.append(best_fitness)

    return best_position, best_fitness, np.asarray(history)


if __name__ == "__main__":
    functions = {
        "Sphere": (sphere, -5.12, 5.12),
        "Rastrigin": (rastrigin, -5.12, 5.12),
        "Ackley": (ackley, -32.0, 32.0),
        "Rosenbrock": (rosenbrock, -5.0, 10.0),
        "Griewank": (griewank, -600.0, 600.0)
    }

    for name, (func, low, high) in functions.items():
        _, value, _ = amo(
            func, dimensions=30, population_size=30, iterations=500,
            lower_bound=low, upper_bound=high, seed=42
        )
        print(f"{name}: {value:.10e}")
