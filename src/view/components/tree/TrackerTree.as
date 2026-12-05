/*//////////////////////////////////////////////////////////////////////////////////

Ok, so the Tracker Tree component requires Audio Samples Data to play!

These are Vector.<Numbers> 

//////////////////////////////////////////////////////////////////////////////////*/
package view.components.tree
{
	import bitmap.BitmapCanvas;
	import flash.geom.Matrix;
	import flash.utils.ByteArray;
	import view.components.waveforms.AbstractWaveform;

	import view.components.tree.AudioBranch;
	import view.components.tree.Branch;
	import view.components.tree.Trunk;
	
	public class TrackerTree extends BitmapCanvas
	{
		private var trunk:Trunk = new Trunk();		// main graphic
		private var liveSources:Array = [];
		private var branches:Array;					// channels
		private var twigs:Array;					// samples and synths
		private var position:int = 0;				// this is the counter
		
		private var matrix:Matrix = new Matrix();
		
		////////////////////////////////////////////////////////////////////////
		public function TrackerTree(initialWidth:Number = 100, initialHeight:Number = 100, transparent:Boolean = false, fillColour:uint = 0) 
		{
			super(initialWidth, initialHeight, transparent, fillColour);
			update();
		}

		
		////////////////////////////////////////////////////////////////////////
		private function createBranch():Branch
		{
			var branch:Branch = new Branch();
			branches.push( branch );
			return branch;
		}
		public function createSource( waveForm:AbstractWaveform ):void
		{
			liveSources[ liveSources.length ] = waveForm;
		}
		
		////////////////////////////////////////////////////////////////////////
		//
		////////////////////////////////////////////////////////////////////////
		public function createAudioTwig( sampleData:ByteArray ):AudioBranch
		{
			var audioTwig:AudioBranch = new AudioBranch();// sampleData );
			twigs.push( audioTwig );
			return audioTwig;
		}
		
		////////////////////////////////////////////////////////////////////////
		// All channel branches are drawn off the base trunk!
		private function drawTrunk( ):void
		{
			// trunk ALWAYS should be the centre of the canvas
			var newHeight:Number = (position > 250 ) ? 250 : position + 1;
			trunk.draw( 50, newHeight );
			matrix.tx = this.width >> 1;
			matrix.ty = this.height;
			super.buffer.draw( trunk, matrix, null, null, null, true );
		}
				
		////////////////////////////////////////////////////////////////////////
		// so this is quite a complex thing... as we are working in realtime,
		public function drawSource( waveForm:AbstractWaveform ):void
		{
			// trunk ALWAYS should be the centre of the canvas
			matrix.tx = 0;
			matrix.ty = 0;
			super.buffer.draw( waveForm, matrix, null, null, null, true );
		}
		
		////////////////////////////////////////////////////////////////////////
		// All audio branches are drawn off the channel branches
		////////////////////////////////////////////////////////////////////////
		private function drawBranch( branch:Branch ):void
		{
			// take a branch as the arg
			
			// position it into place via some translational matrices
			super.buffer.draw( branch, matrix, null, null, null, true );
		}
		
		////////////////////////////////////////////////////////////////////////
		// All audio branches are encapsulated wave form data
		////////////////////////////////////////////////////////////////////////
		private function drawAudioTwig( branch:AudioBranch ):void
		{
			
			// position it into place via some translational matrices
			super.buffer.draw( branch, matrix, null, null, null, true );
		}

		////////////////////////////////////////////////////////////////////////
		// On Every Frame that the Audio API has played and will play
		////////////////////////////////////////////////////////////////////////
		public function update():void
		{
			super.buffer.fillRect( super.buffer.rect, 0 );
			
			drawTrunk ( );
			
			// loop through channels
			for each ( var branch:Branch in branches)
			{
				
			}
			// loop through branches
			for each ( var source:AbstractWaveform in liveSources )
			{
				drawSource( source );
			}
			
			for each ( var twig:Branch in twigs)
			{
				
			}
			
			// double buffered...
			this.bitmapData.lock();
			this.bitmapData.fillRect( this.bitmapData.rect, 0 );
			this.bitmapData.draw( buffer, null, null, null, null, true );
			this.bitmapData.unlock();
			
			position++;
		}
		
	}

}