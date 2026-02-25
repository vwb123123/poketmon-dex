import { useEffect, useState } from "react";
import { Link } from "react-router";
import styled from "styled-components";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useInView } from "react-intersection-observer";
import TopButton from "../components/TopButton.tsx";

interface PokemonType {
    type: {
        name: string;
    };
}

interface PokemonSprites {
    other: {
        "official-artwork": {
            front_default: string;
        };
    };
}

export interface PokemonBasic {
    name: string;
    url: string;
}

export interface PokemonDetail {
    id: number;
    name: string;
    types: PokemonType[];
    sprites: PokemonSprites;
    url?: string;
}

interface ApiResponse {
    results: PokemonBasic[];
    next: string | null;
}

const typeColors: Record<string, string> = {
    normal: "#A8A77A",
    fire: "#EE8130",
    water: "#6390F0",
    electric: "#F7D02C",
    grass: "#7AC74C",
    ice: "#96D9D6",
    fighting: "#C22E28",
    poison: "#A33EA1",
    ground: "#E2BF65",
    flying: "#A98FF3",
    psychic: "#F95587",
    bug: "#A6B91A",
    rock: "#B6A136",
    ghost: "#735797",
    dragon: "#6F35FC",
    steel: "#B7B7CE",
    fairy: "#D685AD",
};

// --- Styled Components ---

const Container = styled.div`
    background-color: #f4f7f9;
    min-height: 100vh;
    padding-bottom: 80px;
`;

const HeaderSection = styled.div`
    padding: 80px 20px 40px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 30px;
`;

const Header = styled.h1`
    font-size: 3.5rem;
    font-weight: 900;
    color: #1e293b;
    margin: 0;
    letter-spacing: -2px;
    &::after {
        content: "";
        display: block;
        width: 60px;
        height: 6px;
        background: #334155;
        margin: 10px auto 0;
        border-radius: 10px;
    }
`;

const SearchWrapper = styled.div`
    position: relative;
    width: 100%;
    max-width: 500px;
`;

const SearchInput = styled.input`
    width: 100%;
    padding: 18px 24px 18px 55px;
    border-radius: 50px;
    border: 2px solid #e2e8f0;
    background: white;
    font-size: 1.1rem;
    color: #1e293b;
    outline: none;
    transition: all 0.3s ease;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
    &:focus {
        border-color: #334155;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
    }
`;

const SearchIcon = styled.span`
    position: absolute;
    left: 22px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 1.2rem;
`;

const PokemonList = styled.div`
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 20px;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 30px;
`;

const Wrapper = styled.div`
    background: white;
    display: flex;
    flex-direction: column;
    border-radius: 28px;
    overflow: hidden;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.03);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    border: 1px solid #e1e8ed;
    &:hover {
        transform: translateY(-10px);
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
    }
`;

const ImageBox = styled.div<{ typeColor: string }>`
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 35px;
    border-bottom: 1px solid #f1f5f9;
    background: linear-gradient(
        135deg,
        ${(props) => `${props.typeColor}25`} 0%,
        ${(props) => `${props.typeColor}05`} 100%
    );
`;

const Img = styled.img`
    width: 150px;
    height: 150px;
    object-fit: contain;
    filter: drop-shadow(0 8px 12px rgba(0, 0, 0, 0.1));
`;

const CardInfo = styled(Link)`
    padding: 24px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    text-decoration: none;
`;

const TypeTag = styled.span<{ color: string }>`
    padding: 3px 12px;
    border-radius: 8px;
    background: ${(props) => props.color};
    color: white;
    font-size: 0.7rem;
    font-weight: 800;
    text-transform: uppercase;
`;

function Home() {
    const [searchTerm, setSearchTerm] = useState("");
    const { ref, inView } = useInView();

    const { data, fetchNextPage, hasNextPage, isFetchingNextPage, status } =
        useInfiniteQuery({
            queryKey: ["pokemons", searchTerm],
            queryFn: async ({
                pageParam = "https://pokeapi.co/api/v2/pokemon?limit=20",
            }) => {
                const res = await fetch(pageParam as string);
                const json: ApiResponse = await res.json();

                const detailedResults: PokemonDetail[] = await Promise.all(
                    json.results.map(async (p: PokemonBasic) => {
                        const detailRes = await fetch(p.url);
                        return await detailRes.json();
                    }),
                );

                if (searchTerm) {
                    const filtered = detailedResults.filter((p) =>
                        p.name.toLowerCase().includes(searchTerm.toLowerCase()),
                    );
                    return { ...json, results: filtered };
                }

                return { ...json, results: detailedResults };
            },
            getNextPageParam: (lastPage) => lastPage.next || undefined,
            initialPageParam: "https://pokeapi.co/api/v2/pokemon?limit=20",
        });

    useEffect(() => {
        if (inView && hasNextPage && !searchTerm)
            fetchNextPage().then(() => {});
    }, [inView, hasNextPage, fetchNextPage, searchTerm]);

    if (status === "pending")
        return (
            <Container>
                <HeaderSection>
                    <Header>LOADING...</Header>
                </HeaderSection>
            </Container>
        );

    return (
        <Container>
            <HeaderSection>
                <Header>Pokédex</Header>
                <SearchWrapper>
                    <SearchIcon>🔍</SearchIcon>
                    <SearchInput
                        placeholder="Search your Pokémon..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </SearchWrapper>
            </HeaderSection>

            <PokemonList>
                {data?.pages.map((page) =>
                    page.results.map((pokemon: PokemonDetail) => {
                        const mainType = pokemon.types[0].type.name;
                        const color = typeColors[mainType] || "#334155";
                        return (
                            <Wrapper
                                key={pokemon.id}
                                style={{ borderColor: `${color}30` }}
                            >
                                <ImageBox typeColor={color}>
                                    <Link to={`/detail/${pokemon.id}`}>
                                        <Img
                                            src={
                                                pokemon.sprites.other[
                                                    "official-artwork"
                                                ].front_default
                                            }
                                            alt={pokemon.name}
                                        />
                                    </Link>
                                </ImageBox>
                                <CardInfo to={`/detail/${pokemon.id}`}>
                                    <div
                                        style={{
                                            display: "flex",
                                            gap: "5px",
                                            marginBottom: "4px",
                                        }}
                                    >
                                        {pokemon.types.map((t) => (
                                            <TypeTag
                                                key={t.type.name}
                                                color={
                                                    typeColors[t.type.name] ||
                                                    "#777"
                                                }
                                            >
                                                {t.type.name}
                                            </TypeTag>
                                        ))}
                                    </div>
                                    <span
                                        style={{
                                            color: "#94a3b8",
                                            fontSize: "0.85rem",
                                            fontWeight: 700,
                                        }}
                                    >
                                        #{String(pokemon.id).padStart(3, "0")}
                                    </span>
                                    <span
                                        style={{
                                            fontSize: "1.3rem",
                                            color: "#1e293b",
                                            fontWeight: 800,
                                            textTransform: "capitalize",
                                        }}
                                    >
                                        {pokemon.name}
                                    </span>
                                </CardInfo>
                            </Wrapper>
                        );
                    }),
                )}
            </PokemonList>

            <div ref={ref} style={{ height: "20px" }}>
                {isFetchingNextPage && (
                    <p
                        style={{
                            textAlign: "center",
                            color: "#94a3b8",
                            fontWeight: 700,
                        }}
                    >
                        Loading more...
                    </p>
                )}
            </div>

            <TopButton />
        </Container>
    );
}

export default Home;
