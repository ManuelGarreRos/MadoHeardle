import styled from "styled-components";

export const Page = styled.main`
  position: relative;
  width: 100%;
  min-height: 100vh;
  overflow-x: hidden;
  padding-bottom: 32px;

  &::before,
  &::after {
    content: "";
    position: fixed;
    top: 90px;
    width: 28vw;
    max-width: 360px;
    min-width: 180px;
    height: calc(100vh - 120px);
    border-radius: 22px;
    border: 1px solid rgba(244, 247, 255, 0.25);
    box-shadow: 0 18px 42px rgba(0, 0, 0, 0.5);
    opacity: 0.45;
    pointer-events: none;
    background-size: cover;
    background-position: center;
    filter: saturate(1.25) contrast(1.08);
  }

  &::before {
    left: 2.2vw;
    background-image:
      linear-gradient(180deg, rgba(6, 8, 15, 0.12), rgba(6, 8, 15, 0.86)),
      url("/82major.jpeg");
  }

  &::after {
    right: 2.2vw;
    background-image:
      linear-gradient(180deg, rgba(6, 8, 15, 0.1), rgba(6, 8, 15, 0.85)),
      url("/JIUNG.jpeg");
  }

  @media (max-width: 1280px) {
    &::before,
    &::after {
      opacity: 0.25;
      width: 24vw;
    }
  }

  @media (max-width: 940px) {
    &::before,
    &::after {
      display: none;
    }
  }
`;

export const Hero = styled.section`
  width: min(92%, 820px);
  margin: 24px auto 18px;
  border: 1px solid rgba(184, 196, 217, 0.35);
  border-radius: 20px;
  padding: 24px 22px;
  background:
    linear-gradient(160deg, rgba(17, 26, 44, 0.93), rgba(32, 18, 39, 0.9)),
    url("/82major.jpeg");
  background-size: cover;
  background-position: center;
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.32);
  text-align: center;
`;

export const HeroTitle = styled.h2`
  margin: 0;
  color: ${({ theme }) => theme.text};
  font-family: "Bebas Neue", sans-serif;
  letter-spacing: 1.8px;
  font-size: clamp(2rem, 4.8vw, 3rem);
  line-height: 1;
  text-align: center;
`;

export const HeroTagline = styled.p`
  margin: 6px 0 0;
  color: ${({ theme }) => theme.text};
  font-weight: 600;
  font-size: clamp(0.9rem, 2vw, 1.05rem);
  text-transform: uppercase;
  letter-spacing: 0.8px;
  opacity: 0.9;
  text-align: center;
`;

export const Container = styled.div`
  width: min(88%, 600px);

  border: 1px solid rgba(184, 196, 217, 0.25);
  border-radius: 16px;
  padding: 22px 20px 20px;
  background: rgba(17, 26, 44, 0.68);
  backdrop-filter: blur(6px);

  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;

  margin: 0 auto 24px;

  @media (max-width: 768px) {
    width: 92%;
    padding: 18px 14px 16px;
  }
`;
