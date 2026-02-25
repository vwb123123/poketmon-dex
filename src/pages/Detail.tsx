import { Link, useParams } from "react-router";
import styled from "styled-components";
import { useQuery } from "@tanstack/react-query";

// --- 타입 정의 ---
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

interface Evolution {
    name: string;
    id: string;
}

type Pokemon = {
    id: number;
    name: string;
    height: number;
    weight: number;
    sprites: { other: { "official-artwork": { front_default: string } } };
    types: { type: { name: string } }[];
    stats: { base_stat: number; stat: { name: string } }[];
    abilities: { ability: { name: string } }[];
};

// --- Styled Components ---

const Container = styled.div<{ bgColor: string }>`
    display: flex;
    flex-direction: column;
    align-items: center;
    background-color: ${(props) => props.bgColor}10;
    min-height: 100vh;
    padding: 60px 20px;
    transition: background-color 0.5s ease;
`;

const PokemonWrapper = styled.div`
    background: white;
    padding: 40px;
    border-radius: 32px;
    width: 100%;
    max-width: 480px;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.05);
`;

const ImageBackground = styled.div<{ typeColor: string }>`
    width: 100%;
    background: ${(props) =>
        `linear-gradient(135deg, ${props.typeColor}20 0%, ${props.typeColor}05 100%)`};
    border-radius: 24px;
    display: flex;
    justify-content: center;
    padding: 30px;
    margin-bottom: 24px;
`;

const TypeBadge = styled.span<{ color: string }>`
    padding: 6px 16px;
    border-radius: 20px;
    background: ${(props) => props.color};
    color: white;
    font-size: 0.8rem;
    font-weight: 800;
    text-transform: uppercase;
`;

const EvolutionWrapper = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-around;
    margin-top: 15px;
    background: #f8fafc;
    padding: 20px;
    border-radius: 20px;
`;

const EvoItem = styled(Link)`
    display: flex;
    flex-direction: column;
    align-items: center;
    text-decoration: none;
    color: inherit;
    transition: transform 0.2s;
    &:hover {
        transform: scale(1.05);
    }
`;

const EvoImg = styled.img`
    width: 70px;
    height: 70px;
`;

const EvoName = styled.span`
    font-size: 0.75rem;
    font-weight: 700;
    margin-top: 5px;
    text-transform: capitalize;
    color: #64748b;
`;

const SectionTitle = styled.h3`
    font-size: 0.9rem;
    color: #64748b;
    margin: 30px 0 12px 0;
    font-weight: 800;
    border-left: 4px solid #334155;
    padding-left: 10px;
`;

const StatBarFill = styled.div<{ width: number; color: string }>`
    height: 100%;
    width: ${(props) => Math.min((props.width / 150) * 100, 100)}%;
    background: ${(props) => props.color};
    transition: width 1s ease-out;
`;

function Detail() {
    const { id } = useParams();

    const fetchFullData = async (id: string) => {
        const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
        const pokemonData: Pokemon = await res.json();

        const speciesRes = await fetch(
            `https://pokeapi.co/api/v2/pokemon-species/${id}`,
        );
        const speciesData = await speciesRes.json();
        const evoRes = await fetch(speciesData.evolution_chain.url);
        const evoData = await evoRes.json();

        const evolutionChain: Evolution[] = [];
        let curr = evoData.chain;
        while (curr) {
            const id = curr.species.url.split("/").filter(Boolean).pop();
            evolutionChain.push({ name: curr.species.name, id: id! });
            curr = curr.evolves_to[0];
        }

        return { pokemonData, evolutionChain };
    };

    const { data, isLoading, isError } = useQuery({
        queryKey: ["detail", id],
        queryFn: () => fetchFullData(id!),
    });

    if (isLoading)
        return (
            <Container bgColor="#f1f5f9">
                <h1>Loading...</h1>
            </Container>
        );
    if (isError)
        return (
            <Container bgColor="#f1f5f9">
                <h1>Error Occurred</h1>
            </Container>
        );

    const pokemon = data!.pokemonData;
    const mainType = pokemon.types[0].type.name;
    const color = typeColors[mainType] || "#334155";

    return (
        <Container bgColor={color}>
            <PokemonWrapper>
                <ImageBackground typeColor={color}>
                    <img
                        src={
                            pokemon.sprites.other["official-artwork"]
                                .front_default
                        }
                        alt={pokemon.name}
                        style={{ width: "220px" }}
                    />
                </ImageBackground>

                <div
                    style={{
                        display: "flex",
                        gap: "8px",
                        justifyContent: "center",
                        marginBottom: "15px",
                    }}
                >
                    {pokemon.types.map((t) => (
                        <TypeBadge
                            key={t.type.name}
                            color={typeColors[t.type.name]}
                        >
                            {t.type.name}
                        </TypeBadge>
                    ))}
                </div>

                <h2
                    style={{
                        textAlign: "center",
                        fontSize: "2.2rem",
                        textTransform: "capitalize",
                        margin: "0 0 20px 0",
                    }}
                >
                    {pokemon.name}
                </h2>

                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "12px",
                    }}
                >
                    <div
                        style={{
                            background: "#f8fafc",
                            padding: "12px",
                            borderRadius: "12px",
                            textAlign: "center",
                        }}
                    >
                        <label
                            style={{
                                fontSize: "0.65rem",
                                color: "#94a3b8",
                                fontWeight: 700,
                            }}
                        >
                            HEIGHT
                        </label>
                        <div style={{ fontWeight: 700 }}>
                            {pokemon.height / 10} m
                        </div>
                    </div>
                    <div
                        style={{
                            background: "#f8fafc",
                            padding: "12px",
                            borderRadius: "12px",
                            textAlign: "center",
                        }}
                    >
                        <label
                            style={{
                                fontSize: "0.65rem",
                                color: "#94a3b8",
                                fontWeight: 700,
                            }}
                        >
                            WEIGHT
                        </label>
                        <div style={{ fontWeight: 700 }}>
                            {pokemon.weight / 10} kg
                        </div>
                    </div>
                </div>

                <SectionTitle>BASE STATS</SectionTitle>
                {pokemon.stats.map((s) => (
                    <div
                        key={s.stat.name}
                        style={{
                            display: "grid",
                            gridTemplateColumns: "80px 1fr 30px",
                            alignItems: "center",
                            gap: "15px",
                            marginBottom: "8px",
                        }}
                    >
                        <label
                            style={{
                                fontSize: "0.7rem",
                                fontWeight: 700,
                                color: "#64748b",
                            }}
                        >
                            {s.stat.name.replace("special-", "S.")}
                        </label>
                        <div
                            style={{
                                height: "8px",
                                background: "#f1f5f9",
                                borderRadius: "4px",
                                overflow: "hidden",
                            }}
                        >
                            <StatBarFill width={s.base_stat} color={color} />
                        </div>
                        <span style={{ fontSize: "0.8rem", fontWeight: 700 }}>
                            {s.base_stat}
                        </span>
                    </div>
                ))}

                <SectionTitle>EVOLUTION CHAIN</SectionTitle>
                <EvolutionWrapper>
                    {data!.evolutionChain.map((evo, index) => (
                        <div
                            key={evo.id}
                            style={{ display: "flex", alignItems: "center" }}
                        >
                            <EvoItem to={`/detail/${evo.id}`}>
                                <EvoImg
                                    src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${evo.id}.png`}
                                />
                                <EvoName>{evo.name}</EvoName>
                            </EvoItem>
                            {index < data!.evolutionChain.length - 1 && (
                                <span
                                    style={{
                                        color: "#cbd5e1",
                                        fontWeight: 900,
                                    }}
                                >
                                    →
                                </span>
                            )}
                        </div>
                    ))}
                </EvolutionWrapper>

                <Link
                    to="/"
                    style={{
                        display: "block",
                        marginTop: "30px",
                        textAlign: "center",
                        background: "#334155",
                        color: "white",
                        padding: "14px",
                        borderRadius: "12px",
                        textDecoration: "none",
                        fontWeight: 700,
                    }}
                >
                    BACK TO LIST
                </Link>
            </PokemonWrapper>
        </Container>
    );
}

export default Detail;
