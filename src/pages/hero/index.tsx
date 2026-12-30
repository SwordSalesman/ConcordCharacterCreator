import { CharacterCreator } from "@/components/characterCreator/CharacterCreator";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import ContentWrapper from "@/components/layout/ContentWrapper";
import useFormContext from "@/hooks/use-form-context";
import useUserContext from "@/hooks/use-user-context";
import { PreMessage } from "../groups";
import { Banner } from "@/components/common/Banner/Banner";

export default function HeroPage() {
	const { user, loading: userLoading } = useUserContext();
	const { loading: formLoading } = useFormContext();

	if (userLoading || (user && formLoading)) {
		return (
			<div className="mt-8">
				<LoadingSpinner />
			</div>
		);
	}

	if (!user) {
		return (
			<PreMessage
				title="Concord Character Creator"
				message="Sign in to build your character for Perth's Concord LARP and submit it for approval."
			/>
		);
	}

	return (
		<ContentWrapper>
			<Banner />
			<CharacterCreator />
		</ContentWrapper>
	);
}
