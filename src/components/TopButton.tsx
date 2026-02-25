import { useEffect, useState } from "react";
import styled from "styled-components";

const ScrollToTopBtn = styled.button<{ show: boolean }>`
    position: fixed;
    bottom: 40px;
    right: 40px;
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background-color: #1e293b;
    color: white;
    border: none;
    cursor: pointer;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 1.5rem;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
    transition: all 0.3s ease;
    z-index: 100;

    opacity: ${(props) => (props.show ? "1" : "0")};
    pointer-events: ${(props) => (props.show ? "auto" : "none")};
    transform: ${(props) =>
        props.show ? "translateY(0)" : "translateY(20px)"};

    &:hover {
        background-color: #334155;
        transform: translateY(-5px);
        box-shadow: 0 15px 30px rgba(0, 0, 0, 0.3);
    }
`;

function TopButton() {
    const [show, setShow] = useState(false);

    useEffect(() => {
        const handleShowButton = () => {
            if (window.scrollY > 300) setShow(true);
            else setShow(false);
        };
        window.addEventListener("scroll", handleShowButton);
        return () => window.removeEventListener("scroll", handleShowButton);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <ScrollToTopBtn show={show} onClick={scrollToTop}>
            ↑
        </ScrollToTopBtn>
    );
}
export default TopButton;
