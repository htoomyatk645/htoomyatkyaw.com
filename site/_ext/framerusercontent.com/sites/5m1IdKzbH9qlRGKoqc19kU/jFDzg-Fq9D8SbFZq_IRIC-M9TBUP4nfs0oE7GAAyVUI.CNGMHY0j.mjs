export const queryParamNames = [];
export default function LegacyStudy(props) {
  if (typeof window !== "undefined") {
    if (window.openPortfolioStudy) window.openPortfolioStudy(props.pathVariables?.KVCXsWDZS);
    else location.replace("/case-study");
  }
  return null;
}
