import { useDispatch, useSelector } from "react-redux";

/** Pre-typed dispatch hook */
export const useAppDispatch = () => useDispatch();

/** Pre-typed selector hook */
export const useAppSelector = useSelector;
