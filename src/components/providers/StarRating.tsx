import { Star, StarHalf } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  rating: number;
  maxRating?: number;
  size?: "sm" | "md" | "lg";
  readonly?: boolean;
  onChange?: (rating: number) => void;
  className?: string;
}

export const StarRating = ({ 
  rating, 
  maxRating = 5, 
  size = "md", 
  readonly = false,
  onChange,
  className 
}: StarRatingProps) => {
  const sizes = {
    sm: "h-3 w-3",
    md: "h-4 w-4", 
    lg: "h-5 w-5"
  };

  const renderStar = (index: number) => {
    const starValue = index + 1;
    const isFilled = rating >= starValue;
    const isHalfFilled = rating >= starValue - 0.5 && rating < starValue;

    const handleClick = () => {
      if (!readonly && onChange) {
        onChange(starValue);
      }
    };

    const starClasses = cn(
      sizes[size],
      "transition-colors duration-150",
      {
        "text-yellow-400 fill-yellow-400": isFilled || isHalfFilled,
        "text-muted-foreground": !isFilled && !isHalfFilled,
        "cursor-pointer hover:text-yellow-400": !readonly && onChange,
      }
    );

    if (isHalfFilled) {
      return (
        <StarHalf 
          key={index}
          className={starClasses}
          onClick={handleClick}
        />
      );
    }

    return (
      <Star 
        key={index}
        className={starClasses}
        onClick={handleClick}
      />
    );
  };

  return (
    <div className={cn("flex items-center gap-0.5", className)}>
      {Array.from({ length: maxRating }, (_, index) => renderStar(index))}
      {!readonly && (
        <span className="ml-1 text-xs text-muted-foreground">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
};