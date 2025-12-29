// Recipe Finder App
// Handles search, display, and favorites

document.addEventListener('DOMContentLoaded', () => {
    const searchBtn = document.getElementById('search-btn');
    const ingredientInput = document.getElementById('ingredient-input');
    const resultsDiv = document.getElementById('results');
    const favoritesDiv = document.getElementById('favorites');

    // Load favorites from localStorage
    let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
    renderFavorites();

    searchBtn.addEventListener('click', () => {
        const ingredient = ingredientInput.value.trim();
        if (ingredient) {
            searchRecipes(ingredient);
        }
    });

    function searchRecipes(ingredient) {
        resultsDiv.innerHTML = '<p>Loading...</p>';
        fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(ingredient)}`)
            .then(res => res.json())
            .then(data => {
                if (data.meals) {
                    resultsDiv.innerHTML = '';
                    data.meals.forEach(meal => {
                        createRecipeCard(meal, resultsDiv, false);
                    });
                } else {
                    resultsDiv.innerHTML = '<p>No recipes found.</p>';
                }
            })
            .catch(() => {
                resultsDiv.innerHTML = '<p>Error fetching recipes.</p>';
            });
    }

    function createRecipeCard(meal, container, isFavorite) {
        const card = document.createElement('div');
        card.className = 'recipe-card';
        card.innerHTML = `
            <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
            <h3>${meal.strMeal}</h3>
            <button>${isFavorite ? 'Remove Favorite' : 'Add to Favorites'}</button>
        `;
        const btn = card.querySelector('button');
        if (isFavorite) btn.classList.add('favorited');
        btn.addEventListener('click', () => {
            if (isFavorite) {
                favorites = favorites.filter(fav => fav.idMeal !== meal.idMeal);
                localStorage.setItem('favorites', JSON.stringify(favorites));
                renderFavorites();
            } else {
                // Fetch full recipe details before adding to favorites
                fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${meal.idMeal}`)
                    .then(res => res.json())
                    .then(data => {
                        if (data.meals && data.meals[0]) {
                            favorites.push(data.meals[0]);
                            localStorage.setItem('favorites', JSON.stringify(favorites));
                            renderFavorites();
                        }
                    });
            }
        });
        // Show instructions if favorite
        if (isFavorite && meal.strInstructions) {
            const instr = document.createElement('p');
            instr.textContent = meal.strInstructions.substring(0, 120) + '...';
            card.appendChild(instr);
        }
        container.appendChild(card);
    }

    function renderFavorites() {
        favoritesDiv.innerHTML = '';
        if (favorites.length === 0) {
            favoritesDiv.innerHTML = '<p>No favorites yet.</p>';
            return;
        }
        favorites.forEach(meal => {
            createRecipeCard(meal, favoritesDiv, true);
        });
    }
});
